// Authentication Controller
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const ApiResponse = require("../utils/response");

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  });
};

// Register new user
const register = async (req, res, next) => {
  try {
    const { full_name, email, password, role } = req.body;

    // Check if user already exists
    const [existingUsers] = await pool.execute(
      "SELECT id FROM Users WHERE email = ?",
      [email],
    );

    if (existingUsers.length > 0) {
      return ApiResponse.error(res, "User with this email already exists", 409);
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const [result] = await pool.execute(
      "INSERT INTO Users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
      [full_name, email, hashedPassword, role],
    );

    const token = generateToken(result.insertId);

    return ApiResponse.success(
      res,
      {
        user: {
          id: result.insertId,
          full_name,
          email,
          role,
        },
        token,
      },
      "User registered successfully",
      201,
    );
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const [users] = await pool.execute(
      "SELECT id, full_name, email, password, role FROM Users WHERE email = ?",
      [email],
    );

    if (users.length === 0) {
      return ApiResponse.error(res, "Invalid email or password", 401);
    }

    const user = users[0];

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return ApiResponse.error(res, "Invalid email or password", 401);
    }

    const token = generateToken(user.id);

    return ApiResponse.success(
      res,
      {
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
        },
        token,
      },
      "Login successful",
    );
  } catch (error) {
    next(error);
  }
};

// Get current user
const getMe = async (req, res, next) => {
  try {
    const [users] = await pool.execute(
      "SELECT id, full_name, email, role, created_at FROM Users WHERE id = ?",
      [req.user.id],
    );

    if (users.length === 0) {
      return ApiResponse.error(res, "User not found", 404);
    }

    return ApiResponse.success(res, users[0], "User profile retrieved");
  } catch (error) {
    next(error);
  }
};

// Update profile
const updateProfile = async (req, res, next) => {
  try {
    const { full_name } = req.body;
    const userId = req.user.id;

    await pool.execute("UPDATE Users SET full_name = ? WHERE id = ?", [
      full_name,
      userId,
    ]);

    const [users] = await pool.execute(
      "SELECT id, full_name, email, role, created_at FROM Users WHERE id = ?",
      [userId],
    );

    return ApiResponse.success(res, users[0], "Profile updated successfully");
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile };
