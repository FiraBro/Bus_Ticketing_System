import { Router } from "express";
import { lockSeatsHandler, createBookingHandler } from "./booking.controller.js";
import { createSeatLockSchema, createBookingSchema } from "./booking.validation.js";
import { protect, validate } from "../../core/middlewares/auth.middleware.js";

const router = Router();

// =============================================================================
// Protected Routes (Required Authentication)
// =============================================================================

router.use(protect); // Global guard for all following booking routes

// Endpoint: POST /api/seat-locks
router.post(
  "/seat-locks",
  validate(createSeatLockSchema),
  lockSeatsHandler
);

// Endpoint: POST /api/bookings
router.post(
  "/bookings",
  validate(createBookingSchema),
  createBookingHandler
);

export default router;
