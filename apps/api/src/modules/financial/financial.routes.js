import { Router } from "express";
import express from "express";

import { checkoutHandler, webhookHandler } from "./financial.controller.js";
import { createCheckoutSessionSchema } from "./financial.validation.js";
import { protect, validate } from "../../core/middlewares/auth.middleware.js";

const router = Router();

// =============================================================================
// PUBLIC ROUTE – Stripe Webhook
// =============================================================================
// IMPORTANT: express.raw() is applied at the route level here.
// This route MUST be registered in app.js BEFORE app.use(express.json()).
// express.raw() keeps req.body as a raw Buffer so Stripe can verify the
// HMAC-SHA256 signature.  If express.json() runs first the body is already
// parsed and signature verification will always fail with a 400.
// =============================================================================
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  webhookHandler
);

// =============================================================================
// PROTECTED ROUTES – Authenticated Passengers Only
// =============================================================================
router.post(
  "/checkout",
  protect,
  validate(createCheckoutSessionSchema),
  checkoutHandler
);

export default router;
