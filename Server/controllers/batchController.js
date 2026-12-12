import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import Lecture from "../models/Lecture.js";
import ApiError from "../utils/ApiError.js";

export const createBatch = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { batchName, description } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const batch = await Batch.create({
      course: course._id,
      batchName: batchName.trim(),
      description: description?.trim() || "",
    });

    res.status(201).json({
      success: true,
      message: "Batch created successfully",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

export const getBatchesByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const batches = await Batch.find({ course: course._id }).sort({
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      message: "Batches retrieved successfully",
      data: batches,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBatch = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.batchId);
    if (!batch) {
      throw new ApiError(404, "Batch not found.");
    }

    const { batchName, description } = req.body;

    if (batchName !== undefined) batch.batchName = batchName.trim();
    if (description !== undefined) batch.description = description.trim();

    await batch.save();

    res.status(200).json({
      success: true,
      message: "Batch updated successfully",
      data: batch,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBatch = async (req, res, next) => {
  try {
    const batch = await Batch.findById(req.params.batchId);
    if (!batch) {
      throw new ApiError(404, "Batch not found.");
    }

    const hasScheduledLectures = await Lecture.exists({
      batch: batch._id,
      status: "scheduled",
    });

    if (hasScheduledLectures) {
      throw new ApiError(
        409,
        "Cannot delete batch because scheduled lectures exist for this batch."
      );
    }

    await Batch.deleteOne({ _id: batch._id });

    res.status(200).json({
      success: true,
      message: "Batch deleted successfully",
      data: { _id: batch._id },
    });
  } catch (error) {
    next(error);
  }
};
