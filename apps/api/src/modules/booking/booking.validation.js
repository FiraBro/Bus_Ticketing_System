import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

// ---------------------------------------------------------------------------
// Seat Lock Validation Schema
// ---------------------------------------------------------------------------
export const createSeatLockSchema = z.object({
  body: z.object({
    trip_id: z
      .string({ required_error: "trip_id is required." })
      .regex(objectIdRegex, { message: "Invalid trip_id format." }),

    seat_numbers: z
      .array(z.string().trim().min(1, "Seat number cannot be empty."), {
        required_error: "seat_numbers array is required.",
      })
      .min(1, "You must specify at least one seat to lock."),
  }),
});

// ---------------------------------------------------------------------------
// Booking Validation Schema
// ---------------------------------------------------------------------------
export const createBookingSchema = z.object({
  body: z
    .object({
      trip_id: z
        .string({ required_error: "trip_id is required." })
        .regex(objectIdRegex, { message: "Invalid trip_id format." }),

      seat_numbers: z
        .array(z.string().trim().min(1, "Seat number cannot be empty."), {
          required_error: "seat_numbers array is required.",
        })
        .min(1, "You must specify at least one seat to book."),

      passengers: z
        .array(
          z.object({
            name: z
              .string({ required_error: "Passenger name is required." })
              .trim()
              .min(1, "Passenger name cannot be empty."),
            age: z
              .number({ required_error: "Passenger age is required." })
              .int("Age must be an integer.")
              .positive("Age must be a positive number."),
            seat_number: z
              .string({ required_error: "Passenger seat_number is required." })
              .trim()
              .min(1, "Passenger seat_number cannot be empty."),
          }),
          { required_error: "passengers list is required." }
        )
        .min(1, "You must specify at least one passenger detail."),
    })
    // Refinement 1: Verify length parity
    .refine((data) => data.passengers.length === data.seat_numbers.length, {
      message: "The number of passenger details must match the number of selected seats.",
      path: ["passengers"],
    })
    // Refinement 2: Verify assigned seats cross-match
    .refine(
      (data) => {
        const seatsInQuery = new Set(data.seat_numbers);
        return data.passengers.every((p) => seatsInQuery.has(p.seat_number));
      },
      {
        message: "Every passenger seat_number must match a seat in the selected seat_numbers list.",
        path: ["passengers"],
      }
    ),
});
