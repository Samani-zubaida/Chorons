import express from "express";
import { body, param } from "express-validator";
import {
  createBatch,
  getBatchesByCourse,
  updateBatch,
  deleteBatch,
} from "../controllers/batchController.js";
import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import validateRequest from "../middleware/validateMiddleware.js";

// Mounted at /api/admin/courses/:courseId/batches
export const courseBatchRouter = express.Router({ mergeParams: true });

courseBatchRouter.use(protect, authorize("admin"));

courseBatchRouter.post(
  "/",
  [
    param("courseId").isMongoId().withMessage("Invalid course ID"),
    body("batchName")
      .trim()
      .notEmpty()
      .withMessage("Batch name is required")
      .isLength({ max: 120 })
      .withMessage("Batch name cannot exceed 120 characters"),
    body("description")
      .optional()
      .isString()
      .withMessage("Description must be a string")
      .isLength({ max: 1000 })
      .withMessage("Batch description cannot exceed 1000 characters"),
    validateRequest,
  ],
  createBatch
);

courseBatchRouter.get(
  "/",
  [
    param("courseId").isMongoId().withMessage("Invalid course ID"),
    validateRequest,
  ],
  getBatchesByCourse
);

// Mounted at /api/admin/batches
export const batchRouter = express.Router();

batchRouter.use(protect, authorize("admin"));

batchRouter.put(
  "/:batchId",
  [
    param("batchId").isMongoId().withMessage("Invalid batch ID"),
    body("batchName")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Batch name cannot be empty")
      .isLength({ max: 120 })
      .withMessage("Batch name cannot exceed 120 characters"),
    body("description")
      .optional()
      .isString()
      .withMessage("Description must be a string")
      .isLength({ max: 1000 })
      .withMessage("Batch description cannot exceed 1000 characters"),
    validateRequest,
  ],
  updateBatch
);

batchRouter.delete(
  "/:batchId",
  [
    param("batchId").isMongoId().withMessage("Invalid batch ID"),
    validateRequest,
  ],
  deleteBatch
);

export default batchRouter;
