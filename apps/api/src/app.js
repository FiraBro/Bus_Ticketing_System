import express from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.routes.js";
import fleetRoutes from "./modules/fleet/fleet.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import searchRoutes from "./modules/search/search.routes.js";
import bookingRoutes from "./modules/booking/booking.routes.js";
import paymentRoutes from "./modules/financial/financial.routes.js";

import globalErrorHandler from "./core/middlewares/error.middleware.js";

const app = express();

// =============================================================================
// ⚠️  WEBHOOK ROUTES – Must be registered BEFORE express.json()
// =============================================================================
// Stripe webhook signature verification requires the raw request body (Buffer).
// If express.json() runs first it parses the body into an object and destroys
// the raw bytes, making constructEvent() throw every time.
// The /webhook route itself applies express.raw() as route-level middleware,
// so only that route bypasses JSON parsing – all other routes are unaffected.
// =============================================================================
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/payments", paymentRoutes); // unversioned alias

// =============================================================================
// Body Parsers (JSON + CORS)
// =============================================================================
app.use(express.json());
app.use(cors());

// =============================================================================
// Health Check
// =============================================================================
app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "API running successfully",
  });
});

// =============================================================================
// Application Routes
// =============================================================================

// Versioned APIs
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/buses", fleetRoutes);
app.use("/api/v1/trips", searchRoutes);
app.use("/api/v1", bookingRoutes);
app.use("/api/v1", inventoryRoutes);

// Standard / Unversioned APIs
app.use("/api/buses", fleetRoutes);
app.use("/api/trips", searchRoutes);
app.use("/api", bookingRoutes);
app.use("/api", inventoryRoutes);

// =============================================================================
// Global Error Handler
// =============================================================================
app.use(globalErrorHandler);

export default app;
