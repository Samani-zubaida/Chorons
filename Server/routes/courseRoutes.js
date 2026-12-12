import express from "express";
import { body, param } from "express-validator";
import {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";
import { courseBatchRouter } from "./batchRoutes.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

// Nested batch routes: /api/admin/courses/:courseId/batches
router.use("/:courseId/batches", courseBatchRouter);

router.post(
  "/",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Course name is required")
      .isLength({ max: 150 })
      .withMessage("Course name cannot exceed 150 characters"),
    body("level")
      .trim()
      .notEmpty()
      .withMessage("Course level is required")
      .isLength({ max: 60 })
      .withMessage("Course level cannot exceed 60 characters"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("Course description is required")
      .isLength({ max: 2000 })
      .withMessage("Course description cannot exceed 2000 characters"),
    body("image")
      .optional()
      .isString()
      .withMessage("Course image must be a string URL or path"),
    validateRequest,
  ],
  createCourse
);

router.get("/", getAllCourses);

router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid course ID"), validateRequest],
  getCourseById
);

router.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid course ID"),
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Course name cannot be empty")
      .isLength({ max: 150 })
      .withMessage("Course name cannot exceed 150 characters"),
    body("level")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Course level cannot be empty")
      .isLength({ max: 60 })
      .withMessage("Course level cannot exceed 60 characters"),
    body("description")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Course description cannot be empty")
      .isLength({ max: 2000 })
      .withMessage("Course description cannot exceed 2000 characters"),
    body("image")
      .optional()
      .isString()
      .withMessage("Course image must be a string"),
    validateRequest,
  ],
  updateCourse
);

router.delete(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid course ID"), validateRequest],
  deleteCourse
);

export default router;
