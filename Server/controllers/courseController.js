import mongoose from "mongoose";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import Lecture from "../models/Lecture.js";
import ApiError from "../utils/ApiError.js";

// POST /api/admin/courses
export const createCourse = async (req, res, next) => {
  try {
    const { name, level, description, image } = req.body;

    const course = await Course.create({
      name: name.trim(),
      level: level.trim(),
      description: description.trim(),
      image: image?.trim() || "",
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/courses
export const getAllCourses = async (_req, res, next) => {
  try {
    const courses = await Course.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Courses retrieved successfully",
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/courses/:id
export const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const batches = await Batch.find({ course: course._id }).sort({
      createdAt: 1,
    });

    const courseData = course.toObject();
    courseData.batches = batches;

    res.status(200).json({
      success: true,
      message: "Course details retrieved successfully",
      data: courseData,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/courses/:id
export const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const { name, level, description, image } = req.body;

    if (name !== undefined) course.name = name.trim();
    if (level !== undefined) course.level = level.trim();
    if (description !== undefined) course.description = description.trim();
    if (image !== undefined) course.image = image.trim();

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/courses/:id
export const deleteCourse = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const course = await Course.findById(req.params.id).session(session);
    if (!course) {
      throw new ApiError(404, "Course not found.");
    }

    const hasScheduledLectures = await Lecture.exists({
      course: course._id,
      status: "scheduled",
    }).session(session);

    if (hasScheduledLectures) {
      throw new ApiError(
        409,
        "Cannot delete course because it has scheduled lectures."
      );
    }

    await Batch.deleteMany({ course: course._id }).session(session);
    await Course.deleteOne({ _id: course._id }).session(session);

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: "Course and its associated batches deleted successfully",
      data: { _id: course._id },
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    await session.endSession();
  }
};
