import mongoose from "mongoose";
import Lecture from "../models/Lecture.js";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import {
  normalizeUtcDate,
  normalizeTimeString,
  timeToMinutes,
} from "../utils/dateTime.js";

const CONFLICT_MESSAGE =
  "This instructor is already assigned to another lecture on this date.";

const isWriteConflictOrDuplicateSlot = (error) => {
  if (!error) return false;
  if (error.code === 11000) {
    const keyPattern = error.keyPattern || {};
    if (keyPattern.instructor && keyPattern.dateKey) {
      return true;
    }
    if (error.message && error.message.includes("instructor_1_dateKey_1")) {
      return true;
    }
  }
  if (
    error.code === 112 ||
    error.codeName === "WriteConflict" ||
    error.hasErrorLabel?.("TransientTransactionError")
  ) {
    return true;
  }
  return false;
};

const populateLectureQuery = (query) =>
  query
    .populate("course", "name level image")
    .populate("batch", "batchName description")
    .populate("instructor", "name email profileImage")
    .populate("createdBy", "name email");

const validateReferencesInSession = async ({
  courseId,
  batchId,
  instructorId,
  session,
}) => {
  const instructor = await User.findById(instructorId).session(session);
  const course = await Course.findById(courseId).session(session);
  const batch = await Batch.findById(batchId).session(session);

  if (!instructor) {
    throw new ApiError(404, "Instructor not found.");
  }
  if (instructor.role !== "instructor") {
    throw new ApiError(
      400,
      "The selected user does not have the instructor role."
    );
  }
  if (!course) {
    throw new ApiError(404, "Course not found.");
  }
  if (!batch) {
    throw new ApiError(404, "Batch not found.");
  }
  if (batch.course.toString() !== course._id.toString()) {
    throw new ApiError(
      400,
      "The selected batch does not belong to the selected course."
    );
  }

  return { instructor, course, batch };
};

// POST /api/admin/lectures
export const scheduleLecture = async (req, res, next) => {
  const courseId = req.body.courseId || req.body.course;
  const batchId = req.body.batchId || req.body.batch;
  const instructorId = req.body.instructorId || req.body.instructor;
  const { date, startTime, endTime } = req.body;

  const normalizedDate = normalizeUtcDate(date);
  if (!normalizedDate) {
    return next(
      new ApiError(400, "Invalid date format. Use a valid YYYY-MM-DD or ISO date.")
    );
  }

  const normalizedStart = normalizeTimeString(startTime);
  const normalizedEnd = normalizeTimeString(endTime);
  if (!normalizedStart || !normalizedEnd) {
    return next(
      new ApiError(400, "Invalid time format. Use 24-hour HH:MM format.")
    );
  }

  if (timeToMinutes(normalizedEnd) <= timeToMinutes(normalizedStart)) {
    return next(new ApiError(400, "End time must be later than start time."));
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    await validateReferencesInSession({
      courseId,
      batchId,
      instructorId,
      session,
    });

    const conflictingLecture = await Lecture.findOne({
      instructor: instructorId,
      dateKey: normalizedDate.dateKey,
      isActive: true,
    }).session(session);

    if (conflictingLecture) {
      throw new ApiError(409, CONFLICT_MESSAGE);
    }

    const [createdLecture] = await Lecture.create(
      [
        {
          course: courseId,
          batch: batchId,
          instructor: instructorId,
          date: normalizedDate.date,
          dateKey: normalizedDate.dateKey,
          startTime: normalizedStart,
          endTime: normalizedEnd,
          status: "scheduled",
          isActive: true,
          createdBy: req.user._id,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    const populated = await populateLectureQuery(
      Lecture.findById(createdLecture._id)
    );

    return res.status(201).json({
      success: true,
      message: "Lecture scheduled successfully",
      data: populated,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    if (isWriteConflictOrDuplicateSlot(error)) {
      return next(new ApiError(409, CONFLICT_MESSAGE));
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

// GET /api/admin/lectures
export const getAllLectures = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.date) {
      const normalized = normalizeUtcDate(req.query.date);
      if (!normalized) {
        throw new ApiError(400, "Invalid date filter. Use YYYY-MM-DD format.");
      }
      filter.dateKey = normalized.dateKey;
    }

    const courseFilter = req.query.course || req.query.courseId;
    if (courseFilter) {
      if (!mongoose.Types.ObjectId.isValid(courseFilter)) {
        throw new ApiError(400, "Invalid course filter ID.");
      }
      filter.course = courseFilter;
    }

    const instructorFilter = req.query.instructor || req.query.instructorId;
    if (instructorFilter) {
      if (!mongoose.Types.ObjectId.isValid(instructorFilter)) {
        throw new ApiError(400, "Invalid instructor filter ID.");
      }
      filter.instructor = instructorFilter;
    }

    if (req.query.status) {
      if (!["scheduled", "completed", "cancelled"].includes(req.query.status)) {
        throw new ApiError(
          400,
          "Invalid status filter. Must be scheduled, completed, or cancelled."
        );
      }
      filter.status = req.query.status;
    }

    const lectures = await populateLectureQuery(
      Lecture.find(filter).sort({ date: 1, startTime: 1 })
    );

    res.status(200).json({
      success: true,
      message: "Lectures retrieved successfully",
      data: lectures,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/lectures/:id
export const getLectureById = async (req, res, next) => {
  try {
    const lecture = await populateLectureQuery(Lecture.findById(req.params.id));

    if (!lecture) {
      throw new ApiError(404, "Lecture not found.");
    }

    res.status(200).json({
      success: true,
      message: "Lecture details retrieved successfully",
      data: lecture,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/lectures/:id
export const updateLecture = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const lecture = await Lecture.findById(req.params.id).session(session);
    if (!lecture) {
      throw new ApiError(404, "Lecture not found.");
    }

    const courseId =
      req.body.courseId || req.body.course || lecture.course.toString();
    const batchId =
      req.body.batchId || req.body.batch || lecture.batch.toString();
    const instructorId =
      req.body.instructorId ||
      req.body.instructor ||
      lecture.instructor.toString();

    let targetDate = lecture.date;
    let targetDateKey = lecture.dateKey;
    if (req.body.date !== undefined) {
      const normalizedDate = normalizeUtcDate(req.body.date);
      if (!normalizedDate) {
        throw new ApiError(
          400,
          "Invalid date format. Use a valid YYYY-MM-DD or ISO date."
        );
      }
      targetDate = normalizedDate.date;
      targetDateKey = normalizedDate.dateKey;
    }

    const targetStartTime =
      req.body.startTime !== undefined
        ? normalizeTimeString(req.body.startTime)
        : lecture.startTime;
    const targetEndTime =
      req.body.endTime !== undefined
        ? normalizeTimeString(req.body.endTime)
        : lecture.endTime;

    if (!targetStartTime || !targetEndTime) {
      throw new ApiError(
        400,
        "Invalid time format. Use 24-hour HH:MM format."
      );
    }

    if (timeToMinutes(targetEndTime) <= timeToMinutes(targetStartTime)) {
      throw new ApiError(400, "End time must be later than start time.");
    }

    const targetStatus =
      req.body.status !== undefined ? req.body.status : lecture.status;
    if (!["scheduled", "completed", "cancelled"].includes(targetStatus)) {
      throw new ApiError(
        400,
        "Invalid status. Must be scheduled, completed, or cancelled."
      );
    }

    await validateReferencesInSession({
      courseId,
      batchId,
      instructorId,
      session,
    });

    const targetIsActive = targetStatus !== "cancelled";

    if (targetIsActive) {
      const conflictingLecture = await Lecture.findOne({
        _id: { $ne: lecture._id },
        instructor: instructorId,
        dateKey: targetDateKey,
        isActive: true,
      }).session(session);

      if (conflictingLecture) {
        throw new ApiError(409, CONFLICT_MESSAGE);
      }
    }

    lecture.course = courseId;
    lecture.batch = batchId;
    lecture.instructor = instructorId;
    lecture.date = targetDate;
    lecture.dateKey = targetDateKey;
    lecture.startTime = targetStartTime;
    lecture.endTime = targetEndTime;
    lecture.status = targetStatus;
    lecture.isActive = targetIsActive;

    await lecture.save({ session });
    await session.commitTransaction();

    const populated = await populateLectureQuery(Lecture.findById(lecture._id));

    return res.status(200).json({
      success: true,
      message: "Lecture updated successfully",
      data: populated,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    if (isWriteConflictOrDuplicateSlot(error)) {
      return next(new ApiError(409, CONFLICT_MESSAGE));
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

// PATCH /api/admin/lectures/:id/cancel
export const cancelLecture = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const lecture = await Lecture.findById(req.params.id).session(session);
    if (!lecture) {
      throw new ApiError(404, "Lecture not found.");
    }

    if (lecture.status !== "cancelled") {
      lecture.status = "cancelled";
      lecture.isActive = false;
      await lecture.save({ session });
    }

    await session.commitTransaction();

    const populated = await populateLectureQuery(Lecture.findById(lecture._id));

    return res.status(200).json({
      success: true,
      message: "Lecture cancelled successfully",
      data: populated,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    return next(error);
  } finally {
    await session.endSession();
  }
};

// DELETE /api/admin/lectures/:id
export const deleteLecture = async (req, res, next) => {
  try {
    const lecture = await Lecture.findByIdAndDelete(req.params.id);
    if (!lecture) {
      throw new ApiError(404, "Lecture not found.");
    }

    res.status(200).json({
      success: true,
      message: "Lecture deleted successfully",
      data: { _id: lecture._id },
    });
  } catch (error) {
    next(error);
  }
};
