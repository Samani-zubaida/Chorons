import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

const authenticateUser = async (email, password, requiredRole = null) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    "+password"
  );

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (requiredRole && user.role !== requiredRole) {
    throw new ApiError(
      403,
      `Access denied. This login endpoint is restricted to ${requiredRole}s.`
    );
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    },
  };
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authenticateUser(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/admin/login
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authenticateUser(email, password, "admin");

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/instructor/login
export const instructorLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authenticateUser(email, password, "instructor");

    res.status(200).json({
      success: true,
      message: "Instructor login successful",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Authenticated user retrieved successfully",
      data: req.user,
    });
  } catch (error) {
    next(error);
  }
};
