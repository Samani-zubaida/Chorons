import ApiError from "../utils/ApiError.js";

export const notFound = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || undefined;

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    const validationErrors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = validationErrors[0]?.message || "Validation error";
    errors = validationErrors;
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const keyPattern = err.keyPattern || {};
    if (keyPattern.instructor && keyPattern.dateKey) {
      message =
        "This instructor is already assigned to another lecture on this date.";
    } else if (keyPattern.email) {
      message = "An account with this email already exists.";
    } else if (keyPattern.course && keyPattern.batchName) {
      message = "A batch with this name already exists for this course.";
    } else {
      const fields = Object.keys(err.keyValue || {});
      message = fields.length
        ? `Duplicate value for ${fields.join(", ")}`
        : "Duplicate resource conflict";
    }
  }

  // JWT errors
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Not authorized. Invalid or expired token.";
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== "test") {
    console.error("Unhandled Server Error:", err);
  }

  const isUnexpectedProdError =
    statusCode >= 500 &&
    !err.isOperational &&
    process.env.NODE_ENV === "production";

  const payload = {
    success: false,
    message: isUnexpectedProdError ? "Internal server error" : message,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
};
