import AppError from "../utils/AppError.js";

// Handle PostgreSQL specific errors
const handlePostgresError = (err) => {
  // 23505: unique_violation
  if (err.code === "23505") {
    return new AppError(`A record with this value already exists (${err.detail || "duplicate entry"}).`, 409);
  }
  // 23503: foreign_key_violation
  if (err.code === "23503") {
    return new AppError(`Referenced record does not exist (${err.detail || "foreign key constraint"}).`, 400);
  }
  // 22P02: invalid_text_representation
  if (err.code === "22P02") {
    return new AppError("Invalid input format for database field.", 400);
  }
  return err;
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again.", 401);

const handleJWTExpiredError = () =>
  new AppError("Your token has expired. Please log in again.", 401);

const globalErrorHandler = (err, _req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  let error = err;
  if (err.code && typeof err.code === "string" && err.code.length === 5) {
    error = handlePostgresError(err);
  }
  if (err.name === "JsonWebTokenError") error = handleJWTError();
  if (err.name === "TokenExpiredError") error = handleJWTExpiredError();

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    return res.status(error.statusCode || 500).json({
      status: error.status || "error",
      message: error.message,
      errors: error.errors,
      stack: error.stack,
    });
  }

  if (error.isOperational) {
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message,
      ...(error.errors && { errors: error.errors }),
    });
  }

  console.error("💥 ERROR:", error);
  return res.status(500).json({
    status: "error",
    message: "Something went wrong!",
  });
};

export default globalErrorHandler;
