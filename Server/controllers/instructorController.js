import User from "../models/User.js";
import Lecture from "../models/Lecture.js";
import ApiError from "../utils/ApiError.js";

// GET /api/admin/instructors
export const getAllInstructors = async (_req, res, next) => {
  try {
    const instructors = await User.find({ role: "instructor" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Instructors retrieved successfully",
      data: instructors,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/instructors
export const createInstructor = async (req, res, next) => {
  try {
    const { name, email, password, profileImage } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const instructor = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "instructor",
      profileImage: profileImage?.trim() || "",
    });

    res.status(201).json({
      success: true,
      message: "Instructor created successfully",
      data: instructor,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/instructors/:id
export const getInstructorById = async (req, res, next) => {
  try {
    const instructor = await User.findOne({
      _id: req.params.id,
      role: "instructor",
    }).select("-password");

    if (!instructor) {
      throw new ApiError(404, "Instructor not found.");
    }

    res.status(200).json({
      success: true,
      message: "Instructor details retrieved successfully",
      data: instructor,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/instructors/:id
export const updateInstructor = async (req, res, next) => {
  try {
    const instructor = await User.findOne({
      _id: req.params.id,
      role: "instructor",
    });

    if (!instructor) {
      throw new ApiError(404, "Instructor not found.");
    }

    const { name, email, password, profileImage } = req.body;

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();
      const duplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: instructor._id },
      });
      if (duplicate) {
        throw new ApiError(409, "An account with this email already exists.");
      }
      instructor.email = normalizedEmail;
    }

    if (name !== undefined) instructor.name = name.trim();
    if (profileImage !== undefined) instructor.profileImage = profileImage.trim();
    if (password !== undefined && password !== "") instructor.password = password;

    await instructor.save();

    const updated = await User.findById(instructor._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Instructor updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/instructors/:id
export const deleteInstructor = async (req, res, next) => {
  try {
    const instructor = await User.findOne({
      _id: req.params.id,
      role: "instructor",
    });

    if (!instructor) {
      throw new ApiError(404, "Instructor not found.");
    }

    const hasScheduledLectures = await Lecture.exists({
      instructor: instructor._id,
      status: "scheduled",
    });

    if (hasScheduledLectures) {
      throw new ApiError(
        409,
        "Cannot delete instructor while scheduled lectures are assigned to them."
      );
    }

    await User.deleteOne({ _id: instructor._id });

    res.status(200).json({
      success: true,
      message: "Instructor deleted successfully",
      data: { _id: instructor._id },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/instructor/lectures
export const getMyLectures = async (req, res, next) => {
  try {
    const filter = { instructor: req.user._id };

    if (req.query.status) {
      if (!["scheduled", "completed", "cancelled"].includes(req.query.status)) {
        throw new ApiError(
          400,
          "Invalid status filter. Must be scheduled, completed, or cancelled."
        );
      }
      filter.status = req.query.status;
    }

    const lectures = await Lecture.find(filter)
      .populate("course", "name level image")
      .populate("batch", "batchName")
      .select("course batch date startTime endTime status createdAt updatedAt")
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      message: "Assigned lectures retrieved successfully",
      data: lectures,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/instructor/lectures/:id
export const getMyLectureById = async (req, res, next) => {
  try {
    const lecture = await Lecture.findById(req.params.id)
      .populate("course", "name level image description")
      .populate("batch", "batchName description");

    if (!lecture) {
      throw new ApiError(404, "Lecture not found.");
    }

    if (lecture.instructor.toString() !== req.user._id.toString()) {
      throw new ApiError(
        403,
        "Access denied. You can only view lectures assigned to your account."
      );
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

// GET /api/instructor/profile
export const getMyProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Instructor profile retrieved successfully",
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};
