import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { env } from "../../config/env.js";
import UserModel from "./auth.model.js";
import AppError from "../../core/utils/AppError.js";
import { query } from "../../config/db.js";

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
};

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.created_at || user.createdAt,
});

export const registerUser = async (data) => {
  const existing = await UserModel.findByEmail(data.email);
  if (existing) {
    throw new AppError("Email already registered.", 409);
  }

  const newUser = await UserModel.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: "passenger",
  });

  return sanitizeUser(newUser);
};

export const loginUser = async ({ email, password }) => {
  const user = await UserModel.findByEmail(email);
  if (!user) {
    throw new AppError("Invalid credentials.", 401);
  }

  const isMatch = await UserModel.verifyPassword(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid credentials.", 401);
  }

  const accessToken = signToken(user);
  return {
    accessToken,
    user: sanitizeUser(user),
  };
};

export const logoutUser = () => ({
  message: "Logged out successfully.",
});

export const forgotPasswordService = async (email) => {
  const user = await UserModel.findByEmail(email);
  if (!user) {
    return { message: "If that email exists, password reset is allowed." };
  }

  const resetToken = jwt.sign(
    { id: user.id, type: "password_reset" },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "1h" }
  );

  return {
    message: "Password reset token generated successfully.",
    resetToken,
  };
};

export const resetPasswordService = async (token, newPassword) => {
  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (err) {
    throw new AppError("Reset token is invalid or has expired.", 400);
  }

  const user = await UserModel.findById(decoded.id);
  if (!user) {
    throw new AppError("Reset token is invalid or has expired.", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
  await query("UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2;", [
    hashedPassword,
    user.id,
  ]);

  const accessToken = signToken(user);
  return {
    accessToken,
    user: sanitizeUser(user),
  };
};

export const changePasswordService = async (userId, oldPassword, newPassword) => {
  const res = await query("SELECT id, name, email, password, role FROM users WHERE id = $1 LIMIT 1;", [
    userId,
  ]);
  const user = res.rows[0];

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const isMatch = await UserModel.verifyPassword(oldPassword, user.password);
  if (!isMatch) {
    throw new AppError("Current password is incorrect.", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
  await query("UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2;", [
    hashedPassword,
    userId,
  ]);

  const accessToken = signToken(user);
  return {
    accessToken,
    user: sanitizeUser(user),
  };
};

export const getMeService = async (userId) => {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError("No user found with that ID.", 404);
  }
  return sanitizeUser(user);
};

export const createStaffUser = async (data) => {
  const existing = await UserModel.findByEmail(data.email);
  if (existing) {
    throw new AppError("Email already registered.", 409);
  }

  const newStaff = await UserModel.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role,
  });

  return sanitizeUser(newStaff);
};
