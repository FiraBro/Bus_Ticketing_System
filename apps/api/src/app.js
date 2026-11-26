import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./modules/auth/auth.routes.js";
import fleetRoutes from "./modules/fleet/fleet.routes.js";
import inventoryRoutes from "./modules/inventory/inventory.routes.js";
import searchRoutes from "./modules/search/search.routes.js";
import bookingRoutes from "./modules/booking/booking.routes.js";
import paymentRoutes from "./modules/financial/financial.routes.js";

import globalErrorHandler from "./core/middlewares/error.middleware.js";
import { env } from "./config/env.js";
import { query } from "./config/db.js";
import { getIsRedisAvailable } from "./config/redis.js";

const app = express();

// =============================================================================
// Security Middleware
// =============================================================================
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));

// Rate limiting (configurable per requirements)
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "fail",
    message: "Too many requests from this IP, please try again later.",
  },
});
app.use("/api", limiter);

// =============================================================================
// Stripe Raw Webhook Handling (before express.json)
// =============================================================================
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/payments", paymentRoutes);

// =============================================================================
// Body Parsers
// =============================================================================
app.use(express.json());

// =============================================================================
// Health Check Endpoint
// =============================================================================
app.get("/health", async (_req, res) => {
  let dbStatus = "up";
  try {
    await query("SELECT 1;");
  } catch (err) {
    dbStatus = "down";
  }

  const redisStatus = getIsRedisAvailable() ? "up" : "fallback_db";

  const statusCode = dbStatus === "up" ? 200 : 503;
  return res.status(statusCode).json({
    status: dbStatus === "up" ? "success" : "degraded",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus,
      redis: redisStatus,
    },
  });
});

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "Bus Ticketing System API running successfully",
  });
});

// =============================================================================
// Application Routes
// =============================================================================
app.use("/api/v1/auth", authRoutes);
app.use("/api/auth", authRoutes);

app.use("/api/v1/buses", fleetRoutes);
app.use("/api/buses", fleetRoutes);

app.use("/api/v1/trips", searchRoutes);
app.use("/api/trips", searchRoutes);

app.use("/api/v1", bookingRoutes);
app.use("/api", bookingRoutes);

app.use("/api/v1", inventoryRoutes);
app.use("/api", inventoryRoutes);

// =============================================================================
// Global Error Handler
// =============================================================================
app.use(globalErrorHandler);

export default app;
