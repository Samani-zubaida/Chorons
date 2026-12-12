import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

export const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    const firstMessage = formatted[0]?.message || "Validation failed";
    return next(new ApiError(400, firstMessage, formatted));
  }
  return next();
};

export default validateRequest;
