import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

// ---------------------------------------------------------------------------
// Checkout Session Validation Schema
// ---------------------------------------------------------------------------
export const createCheckoutSessionSchema = z.object({
  body: z.object({
    booking_id: z
      .string({ required_error: "booking_id is required." })
      .regex(objectIdRegex, { message: "Invalid booking_id format." }),
  }),
});
