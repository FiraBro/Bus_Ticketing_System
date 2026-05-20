import crypto from "crypto";
import mongoose from "mongoose";

import stripe from "../../lib/stripe.js";
import { Payment, Ticket } from "./financial.model.js";
import { Booking, SeatLock } from "../booking/booking.model.js";
import AppError from "../../core/utils/AppError.js";

// ---------------------------------------------------------------------------
// Dummy email notification helper
// Replace with a real email provider (SendGrid, Nodemailer etc.) in production.
// ---------------------------------------------------------------------------
const dispatchConfirmationEmail = async (booking, tickets) => {
  // Fire-and-forget – errors here must not break the booking flow
  setImmediate(() => {
    console.log("\n📧 [EMAIL EVENT] Confirmation email triggered");
    console.log(`   To booking owner : user_id ${booking.user_id}`);
    console.log(`   Booking ID       : ${booking._id}`);
    console.log(`   Tickets issued   : ${tickets.length}`);
    tickets.forEach((t) => {
      console.log(
        `     • Seat ${t.seat_number} | Passenger: ${t.passenger_name} | Code: ${t.ticket_code}`
      );
    });
    console.log("📧 [EMAIL EVENT] End\n");
  });
};

// ---------------------------------------------------------------------------
// 1. Payment Initiation
// ---------------------------------------------------------------------------
/**
 * Creates a Stripe Checkout session for a pending booking.
 * Persists a Payment document in 'pending' status.
 * Returns the Stripe-hosted Checkout URL.
 */
export const initiateCheckout = async (userId, bookingId) => {
  // Fetch the booking, verify ownership and status
  const booking = await Booking.findOne({
    _id: bookingId,
    user_id: userId,
  }).lean();

  if (!booking) {
    throw new AppError(
      "Booking not found or you do not have permission to pay for it.",
      404
    );
  }
  if (booking.status !== "pending") {
    throw new AppError(
      `This booking cannot be paid. Current status: '${booking.status}'.`,
      400
    );
  }

  // Guard: prevent duplicate checkout sessions for the same booking
  const existingPayment = await Payment.findOne({
    booking_id: booking._id,
    status: "pending",
  }).lean();
  if (existingPayment) {
    throw new AppError(
      "A pending payment already exists for this booking. Complete or cancel it first.",
      409
    );
  }

  const currency = process.env.PAYMENT_CURRENCY || "usd";

  // Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency,
          product_data: {
            name: "Bus Ticket Booking",
            description: `Trip ID: ${booking.trip_id} | Seats: ${booking.seats.join(", ")}`,
          },
          // Stripe requires amounts in the smallest currency unit (cents)
          unit_amount: Math.round(booking.total_price * 100),
        },
        quantity: 1,
      },
    ],
    // Pass booking_id in metadata so webhook can identify the booking
    metadata: {
      booking_id: booking._id.toString(),
    },
    success_url: `${process.env.CLIENT_SUCCESS_URL || "http://localhost:3000/success"}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_CANCEL_URL || "http://localhost:3000/cancel"}`,
    // Expire session after 30 minutes (matches seat lock duration buffer)
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
  });

  // Persist pending payment record
  await Payment.create({
    booking_id: booking._id,
    stripe_session_id: session.id,
    amount: booking.total_price,
    currency,
    status: "pending",
  });

  return session.url;
};

// ---------------------------------------------------------------------------
// 2. Webhook Event Router
// ---------------------------------------------------------------------------
/**
 * Routes a verified Stripe event to the correct handler.
 * Called by the webhook controller AFTER signature verification.
 */
export const handleWebhookEvent = async (event) => {
  switch (event.type) {
    case "checkout.session.completed":
      await processSuccessfulPayment(event.data.object);
      break;

    case "checkout.session.expired":
      await processExpiredSession(event.data.object);
      break;

    case "charge.failed":
      await processChargeFailure(event.data.object);
      break;

    default:
      console.log(`ℹ️  [Webhook] Unhandled event type: ${event.type}`);
  }
};

// ---------------------------------------------------------------------------
// 3. Success Flow – atomic transaction
// ---------------------------------------------------------------------------
const processSuccessfulPayment = async (session) => {
  const { id: stripeSessionId, metadata } = session;
  const bookingId = metadata?.booking_id;

  if (!bookingId) {
    console.error("[Webhook] checkout.session.completed missing booking_id in metadata.");
    return;
  }

  const mongoSession = await mongoose.startSession();
  mongoSession.startTransaction();

  try {
    // A. Mark payment as paid
    const payment = await Payment.findOneAndUpdate(
      { stripe_session_id: stripeSessionId },
      { status: "paid" },
      { new: true, session: mongoSession }
    );
    if (!payment) {
      throw new Error(`Payment record not found for Stripe session: ${stripeSessionId}`);
    }

    // B. Confirm the booking
    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status: "confirmed" },
      { new: true, session: mongoSession }
    );
    if (!booking) {
      throw new Error(`Booking not found: ${bookingId}`);
    }

    // C. Generate one ticket per passenger
    const ticketDocs = booking.passengers.map((passenger) => {
      const ticketCode = crypto.randomBytes(20).toString("hex"); // 40-char hex token
      return {
        booking_id: booking._id,
        passenger_name: passenger.name,
        seat_number: passenger.seat_number,
        ticket_code: ticketCode,
        // QR payload: JSON string containing all verifiable data
        qr_code_data: JSON.stringify({
          ticket_code: ticketCode,
          booking_id: booking._id,
          seat: passenger.seat_number,
          passenger: passenger.name,
          trip_id: booking.trip_id,
        }),
        issuedAt: new Date(),
      };
    });

    const tickets = await Ticket.insertMany(ticketDocs, { session: mongoSession });

    // D. Release seat locks for only this booking's seats
    //    (NOT the entire trip – other passengers may still be in checkout)
    await SeatLock.deleteMany(
      {
        trip_id: booking.trip_id,
        seat_number: { $in: booking.seats },
      },
      { session: mongoSession }
    );

    await mongoSession.commitTransaction();

    console.log(
      `✅ [Webhook] Payment confirmed. Booking ${bookingId} – ${tickets.length} ticket(s) issued.`
    );

    // E. Dispatch dummy confirmation email (outside transaction – fire-and-forget)
    await dispatchConfirmationEmail(booking, tickets);
  } catch (err) {
    await mongoSession.abortTransaction();
    console.error("[Webhook] processSuccessfulPayment transaction aborted:", err.message);
    throw err; // re-throw so webhook controller returns 500 for Stripe to retry
  } finally {
    mongoSession.endSession();
  }
};

// ---------------------------------------------------------------------------
// 4. Failure Flow – checkout.session.expired
// ---------------------------------------------------------------------------
const processExpiredSession = async (session) => {
  const { id: stripeSessionId, metadata } = session;
  const bookingId = metadata?.booking_id;

  if (!bookingId) {
    console.error("[Webhook] checkout.session.expired missing booking_id in metadata.");
    return;
  }

  const mongoSession = await mongoose.startSession();
  mongoSession.startTransaction();

  try {
    await Payment.findOneAndUpdate(
      { stripe_session_id: stripeSessionId },
      { status: "failed" },
      { session: mongoSession }
    );

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status: "expired" },
      { new: true, session: mongoSession }
    );

    if (booking) {
      // Release the seat locks so other passengers can claim them
      await SeatLock.deleteMany(
        {
          trip_id: booking.trip_id,
          seat_number: { $in: booking.seats },
        },
        { session: mongoSession }
      );
    }

    await mongoSession.commitTransaction();
    console.log(`⏰ [Webhook] Session expired. Booking ${bookingId} marked 'expired'. Seats released.`);
  } catch (err) {
    await mongoSession.abortTransaction();
    console.error("[Webhook] processExpiredSession transaction aborted:", err.message);
    throw err;
  } finally {
    mongoSession.endSession();
  }
};

// ---------------------------------------------------------------------------
// 5. Failure Flow – charge.failed
// ---------------------------------------------------------------------------
const processChargeFailure = async (charge) => {
  // charge.failed does NOT carry session metadata; we look up via payment_intent
  // We store the Stripe session ID not the payment intent, so we log and skip gracefully.
  // Best practice: also listen for `checkout.session.expired` which fires reliably.
  const paymentIntentId = charge?.payment_intent;
  console.warn(
    `⚠️  [Webhook] charge.failed received (payment_intent: ${paymentIntentId}). ` +
      "Relying on checkout.session.expired for seat release."
  );
};
