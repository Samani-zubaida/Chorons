import express from "express";
import { body } from "express-validator";
import {
  login,
  adminLogin,
  instructorLogin,
  getMe,
} from "../controllers/authController.js";
import protect from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateMiddleware.js";

const router = express.Router();

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isString()
    .withMessage("Password must be a string"),
  validateRequest,
];

router.post("/login", loginValidation, login);
router.post("/admin/login", loginValidation, adminLogin);
router.post("/instructor/login", loginValidation, instructorLogin);
router.get("/me", protect, getMe);

export default router;
