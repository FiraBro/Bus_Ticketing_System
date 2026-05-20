// src/modules/financial/financial.model.js
import mongoose from "mongoose";

// ------------------------------------------------------------
// Payments Schema
// ------------------------------------------------------------
const paymentSchema = new mongoose.Schema(
  {
    booking_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "A payment must reference a booking."],
    },
    stripe_session_id: {
      type: String,
      required: [true, "Stripe session identifier is required."],
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Payment amount is required."],
      min: [0, "Amount cannot be negative."],
    },
    currency: {
      type: String,
      required: [true, "Currency is required."],
      default: "usd",
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "paid", "failed"],
        message: "Status must be pending, paid, or failed.",
      },
      default: "pending",
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

paymentSchema.index({ stripe_session_id: 1 }, { unique: true });

export const Payment = mongoose.model("Payment", paymentSchema);

// ------------------------------------------------------------
// Tickets Schema
// ------------------------------------------------------------
const ticketSchema = new mongoose.Schema(
  {
    booking_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Ticket must reference a booking."],
    },
    passenger_name: {
      type: String,
      required: [true, "Passenger name is required."],
      trim: true,
    },
    seat_number: {
      type: String,
      required: [true, "Seat number is required."],
      trim: true,
    },
    ticket_code: {
      type: String,
      required: [true, "Ticket code is required."],
      unique: true,
      trim: true,
    },
    qr_code_data: {
      type: String,
      required: [true, "QR code data is required."],
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

ticketSchema.index({ ticket_code: 1 }, { unique: true });

export const Ticket = mongoose.model("Ticket", ticketSchema);
