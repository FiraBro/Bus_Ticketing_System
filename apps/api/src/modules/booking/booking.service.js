import { SeatLock, Booking } from "./booking.model.js";
import Trip from "../inventory/trips.model.js";
import AppError from "../../core/utils/AppError.js";

// ---------------------------------------------------------------------------
// 1. Lock Seats Concurrency Engine
// ---------------------------------------------------------------------------
export const lockSeats = async (userId, tripId, seatNumbers) => {
  // Normalize seat numbers to uppercase to ensure complete case-insensitivity
  const normalizedSeats = seatNumbers.map((seat) => seat.trim().toUpperCase());

  // 1. Physically delete any logically expired locks for these seats to free unique index space immediately
  await SeatLock.deleteMany({
    trip_id: tripId,
    seat_number: { $in: normalizedSeats },
    expires_at: { $lte: new Date() }
  });

  // A. Retrieve trip populated with bus details to confirm existence and check physical seats
  const trip = await Trip.findById(tripId).populate("bus_id");
  if (!trip) {
    throw new AppError("The referenced Trip does not exist.", 404);
  }

  // B. Verify that all requested seat numbers physically exist in the bus layout catalog
  const busSeatNumbers = new Set(
    trip.bus_id.seat_layout.map((s) => s.seat_number.toUpperCase())
  );
  for (const seat of normalizedSeats) {
    if (!busSeatNumbers.has(seat)) {
      throw new AppError(`Seat '${seat}' is physically invalid for this vehicle fleet layout.`, 400);
    }
  }

  // C. Verify that none of these seats are already permanently booked (confirmed status)
  const alreadyBooked = await Booking.findOne({
    trip_id: tripId,
    seats: { $in: normalizedSeats },
    status: "confirmed",
  });
  if (alreadyBooked) {
    throw new AppError("One or more selected seats have already been permanently booked.", 409);
  }

  // D. Verify that none of these seats are currently locked by other passengers
  const alreadyLocked = await SeatLock.findOne({
    trip_id: tripId,
    seat_number: { $in: normalizedSeats },
    expires_at: { $gt: new Date() }, // Active check (ignores logical background TTL lag)
  });
  if (alreadyLocked) {
    throw new AppError("One or more selected seats are temporarily locked by another checkout session.", 409);
  }

  // E. Acquire locks: Calculate expiry time (5 minutes from now)
  const lockDurationMinutes = 5;
  const expiresAt = new Date(Date.now() + lockDurationMinutes * 60 * 1000);

  const lockDocuments = normalizedSeats.map((seat) => ({
    trip_id: tripId,
    seat_number: seat,
    user_id: userId,
    expires_at: expiresAt,
  }));

  try {
    // Attempt batch insert
    const createdLocks = await SeatLock.insertMany(lockDocuments, { ordered: true });
    return createdLocks;
  } catch (err) {
    // Catch MongoDB Duplicate Key Error (Code 11000) representing a simultaneous race condition
    if (err.code === 11000) {
      throw new AppError(
        "One or more selected seats have already been locked by a concurrent transaction request.",
        409
      );
    }
    throw err;
  }
};

// ---------------------------------------------------------------------------
// 2. Create Booking Core
// ---------------------------------------------------------------------------
export const createBooking = async (userId, tripId, seatNumbers, passengerDetails) => {
  // Normalize seat numbers and passenger metadata to uppercase
  const normalizedSeats = seatNumbers.map((seat) => seat.trim().toUpperCase());
  const normalizedPassengers = passengerDetails.map((p) => ({
    ...p,
    seat_number: p.seat_number.trim().toUpperCase(),
  }));

  // A. Verify trip presence and retrieve ticket pricing
  const trip = await Trip.findById(tripId);
  if (!trip) {
    throw new AppError("The referenced Trip does not exist.", 404);
  }

  // B. Verify that the passenger holds active, unexpired locks for ALL requested seats
  const activeLocksCount = await SeatLock.countDocuments({
    trip_id: tripId,
    seat_number: { $in: normalizedSeats },
    user_id: userId,
    expires_at: { $gt: new Date() }, // logical expiration check
  });

  if (activeLocksCount !== normalizedSeats.length) {
    throw new AppError(
      "Seat locks have expired or were not acquired. Please lock your seats before booking.",
      400
    );
  }

  // C. Calculate final pricing
  const totalPricing = trip.price * normalizedSeats.length;

  // D. Create Booking Document in standard 'pending' status
  const booking = await Booking.create({
    user_id: userId,
    trip_id: tripId,
    seats: normalizedSeats,
    passengers: normalizedPassengers,
    total_price: totalPricing,
    status: "pending",
  });

  return booking;
};
