import express from "express";
import mongoose from "mongoose";
import { body, param } from "express-validator";
import {
  scheduleLecture,
  getAllLectures,
  getLectureById,
  updateLecture,
  cancelLecture,
  deleteLecture,
} from "../controllers/lectureController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

const validateRequiredReference = (primaryKey, aliasKey, label) =>
  body(primaryKey).custom((value, { req }) => {
    const resolved = value || req.body[aliasKey];
    if (!resolved) {
      throw new Error(`${label} is required`);
    }
    if (!mongoose.Types.ObjectId.isValid(resolved)) {
      throw new Error(`Invalid ${label}`);
    }
    return true;
  });

const validateOptionalReference = (primaryKey, aliasKey, label) =>
  body(primaryKey).custom((value, { req }) => {
    const resolved = value !== undefined ? value : req.body[aliasKey];
    if (resolved !== undefined && !mongoose.Types.ObjectId.isValid(resolved)) {
      throw new Error(`Invalid ${label}`);
    }
    return true;
  });

router.post(
  "/",
  [
    validateRequiredReference("courseId", "course", "courseId"),
    validateRequiredReference("batchId", "batch", "batchId"),
    validateRequiredReference("instructorId", "instructor", "instructorId"),
    body("date").notEmpty().withMessage("Lecture date is required"),
    body("startTime").notEmpty().withMessage("Start time is required"),
    body("endTime").notEmpty().withMessage("End time is required"),
    validateRequest,
  ],
  scheduleLecture
);

router.get("/", getAllLectures);

router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid lecture ID"), validateRequest],
  getLectureById
);

router.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid lecture ID"),
    validateOptionalReference("courseId", "course", "courseId"),
    validateOptionalReference("batchId", "batch", "batchId"),
    validateOptionalReference("instructorId", "instructor", "instructorId"),
    body("status")
      .optional()
      .isIn(["scheduled", "completed", "cancelled"])
      .withMessage("Status must be scheduled, completed, or cancelled"),
    validateRequest,
  ],
  updateLecture
);

router.patch(
  "/:id/cancel",
  [param("id").isMongoId().withMessage("Invalid lecture ID"), validateRequest],
  cancelLecture
);

router.delete(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid lecture ID"), validateRequest],
  deleteLecture
);

export default router;
