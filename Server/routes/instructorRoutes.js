import express from "express";
import { body, param } from "express-validator";
import {
  getAllInstructors,
  createInstructor,
  getInstructorById,
  updateInstructor,
  deleteInstructor,
  getMyLectures,
  getMyLectureById,
  getMyProfile,
} from "../controllers/instructorController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateMiddleware.js";

// Admin routes mounted at /api/admin/instructors
export const adminInstructorRouter = express.Router();

adminInstructorRouter.use(protect, authorize("admin"));

adminInstructorRouter.get("/", getAllInstructors);

adminInstructorRouter.post(
  "/",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Please provide a valid email address"),
    body("password")
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    body("profileImage")
      .optional()
      .isString()
      .withMessage("Profile image must be a string URL or path"),
    validateRequest,
  ],
  createInstructor
);

adminInstructorRouter.get(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid instructor ID"),
    validateRequest,
  ],
  getInstructorById
);

adminInstructorRouter.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid instructor ID"),
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name cannot be empty")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .optional()
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address"),
    body("password")
      .optional({ values: "falsy" })
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    body("profileImage")
      .optional()
      .isString()
      .withMessage("Profile image must be a string"),
    validateRequest,
  ],
  updateInstructor
);

adminInstructorRouter.delete(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid instructor ID"),
    validateRequest,
  ],
  deleteInstructor
);

// Instructor self-service routes mounted at /api/instructor
export const instructorSelfRouter = express.Router();

instructorSelfRouter.use(protect, authorize("instructor"));

instructorSelfRouter.get("/lectures", getMyLectures);

instructorSelfRouter.get(
  "/lectures/:id",
  [
    param("id").isMongoId().withMessage("Invalid lecture ID"),
    validateRequest,
  ],
  getMyLectureById
);

instructorSelfRouter.get("/profile", getMyProfile);

export default instructorSelfRouter;
