import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Seat Lock Schema
// ---------------------------------------------------------------------------
const seatLockSchema = new mongoose.Schema(
  {
    trip_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: [true, "A seat lock must refer to a scheduled trip."],
    },
    seat_number: {
      type: String,
      required: [true, "A seat lock must specify a seat number."],
      trim: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A seat lock must refer to the locking passenger."],
    },
    expires_at: {
      type: Date,
      required: [true, "A seat lock must have an expiration timestamp."],
    },
  },
  { timestamps: true }
);

// Unique compound index (prevents concurrent locking of the same seat on a trip)
seatLockSchema.index({ trip_id: 1, seat_number: 1 }, { unique: true });

// TTL Index for automatic self-deletion by MongoDB background task
seatLockSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

export const SeatLock = mongoose.model("SeatLock", seatLockSchema);

// ---------------------------------------------------------------------------
// Passenger Schema (Nested subdocument)
// ---------------------------------------------------------------------------
const passengerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "A passenger must have a name."],
    trim: true,
  },
  age: {
    type: Number,
    required: [true, "A passenger must have an age."],
    min: [0, "Age cannot be negative."],
  },
  seat_number: {
    type: String,
    required: [true, "A passenger must be assigned a seat number."],
    trim: true,
  },
});

// ---------------------------------------------------------------------------
// Booking Schema
// ---------------------------------------------------------------------------
const bookingSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A booking must belong to a user."],
    },
    trip_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: [true, "A booking must belong to a scheduled trip."],
    },
    seats: {
      type: [String],
      required: [true, "A booking must have at least one seat."],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "A booking must specify at least one seat.",
      },
    },
    passengers: {
      type: [passengerSchema],
      required: [true, "A booking must specify passenger details."],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "A booking must specify passenger details.",
      },
    },
    total_price: {
      type: Number,
      required: [true, "A booking must have a total price."],
      min: [0, "Total price cannot be negative."],
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "confirmed", "failed", "expired"],
        message: "Status must be: pending, confirmed, failed, or expired.",
      },
      default: "pending",
    },
  },
  { timestamps: true }
);

// Indexes
bookingSchema.index({ user_id: 1 });
bookingSchema.index({ trip_id: 1 });

export const Booking = mongoose.model("Booking", bookingSchema);
