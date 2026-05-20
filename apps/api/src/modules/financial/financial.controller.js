import stripe from "../../lib/stripe.js";
import catchAsync from "../../core/utils/catchAsync.js";
import { initiateCheckout, handleWebhookEvent } from "./financial.service.js";

// ---------------------------------------------------------------------------
// Helper: uniform JSON response shape (matches existing codebase convention)
// ---------------------------------------------------------------------------
const sendResponse = (res, statusCode, data = null, message = null) => {
  return res.status(statusCode).json({
    status: "success",
    ...(message && { message }),
    ...(data && { data }),
  });
};

// ---------------------------------------------------------------------------
// POST /api/v1/payments/checkout  (Protected – authenticated passengers only)
// ---------------------------------------------------------------------------
/**
 * Validates the booking, creates a Stripe Checkout session,
 * persists a pending Payment record, and returns the redirect URL.
 *
 * Validation is handled upstream by the Zod middleware (createCheckoutSessionSchema).
 */
export const checkoutHandler = catchAsync(async (req, res) => {
  const { booking_id } = req.body;
  const userId = req.user._id; // injected by protect middleware

  const checkoutUrl = await initiateCheckout(userId, booking_id);

  return sendResponse(
    res,
    200,
    { url: checkoutUrl },
    "Stripe Checkout session created. Redirect the user to the returned URL."
  );
});

// ---------------------------------------------------------------------------
// POST /api/v1/payments/webhook  (Public – Stripe only)
// ---------------------------------------------------------------------------
/**
 * Receives raw Stripe webhook payloads.
 * MUST be mounted with express.raw({ type: "application/json" }) middleware
 * BEFORE express.json() is applied globally – see app.js.
 *
 * Steps:
 *  1. Verify the Stripe-Signature header using the webhook signing secret.
 *  2. Pass the verified event to the service layer for processing.
 *  3. Always return 200 quickly so Stripe does not retry unnecessarily.
 */
export const webhookHandler = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    console.warn("⚠️  [Webhook] Request received without Stripe-Signature header.");
    return res.status(400).send("Missing stripe-signature header.");
  }

  let event;

  try {
    // req.body is a raw Buffer because of express.raw() on this route
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`⚠️  [Webhook] Signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook signature error: ${err.message}`);
  }

  try {
    await handleWebhookEvent(event);
    // Acknowledge receipt immediately – processing is async
    return res.status(200).json({ received: true });
  } catch (err) {
    // Returning 500 tells Stripe the event was not processed; it will retry
    console.error(`❌ [Webhook] Event processing failed (${event.type}):`, err.message);
    return res.status(500).send("Webhook handler error. Stripe will retry.");
  }
};
