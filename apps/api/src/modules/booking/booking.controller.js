import catchAsync from "../../core/utils/catchAsync.js";
import { lockSeats, createBooking } from "./booking.service.js";

// ---------------------------------------------------------------------------
// Helper: Standard JSON Response Format
// ---------------------------------------------------------------------------
const sendResponse = (res, statusCode, data = null, message = null) => {
  return res.status(statusCode).json({
    status: "success",
    ...(message && { message }),
    ...(data && { data }),
  });
};

// ---------------------------------------------------------------------------
// Lock Seats Handler
// ---------------------------------------------------------------------------
export const lockSeatsHandler = catchAsync(async (req, res) => {
  const { trip_id, seat_numbers } = req.body;
  const userId = req.user._id; // Logged-in passenger injected by protect middleware

  const locks = await lockSeats(userId, trip_id, seat_numbers);

  return sendResponse(res, 201, { locks }, "Seats locked successfully for 5 minutes.");
});

// ---------------------------------------------------------------------------
// Create Booking Handler
// ---------------------------------------------------------------------------
export const createBookingHandler = catchAsync(async (req, res) => {
  const { trip_id, seat_numbers, passengers } = req.body;
  const userId = req.user._id; // Logged-in passenger injected by protect middleware

  const booking = await createBooking(userId, trip_id, seat_numbers, passengers);

  return sendResponse(res, 201, { booking }, "Booking reservation initialized successfully in pending status.");
});
