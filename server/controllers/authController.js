import crypto from 'node:crypto';
import User from '../models/User.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { sendTokenCookie, clearTokenCookie } from '../utils/token.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

export const register = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists.');

  // Role is never read from the request: public registration can only create customers.
  const user = await User.create({ name, email, password, phone, role: 'customer' });
  sendTokenCookie(res, user._id);
  sendSuccess(res, { status: 201, message: 'Registration successful.', data: { user } });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password.');
  if (!user.isActive) throw new ApiError(403, 'Your account has been disabled. Please contact support.');

  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  sendTokenCookie(res, user._id);
  sendSuccess(res, { message: 'Logged in successfully.', data: { user } });
};

export const logout = (req, res) => {
  clearTokenCookie(res);
  sendSuccess(res, { message: 'Logged out.' });
};

export const getMe = (req, res) => sendSuccess(res, { data: { user: req.user } });

export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email, isActive: true });

  if (user) {
    const token = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
    const resetUrl = `${env.clientUrl}/reset-password/${token}`;
    const sent = await sendPasswordResetEmail(user, resetUrl);
    if (!sent && env.nodeEnv === 'development') {
      console.log(`[dev] Email not sent. Password reset link for ${user.email}: ${resetUrl}`);
    }
  }
  // Same response either way so account existence is not revealed.
  sendSuccess(res, { message: 'If an account exists for that email, a reset link has been sent.' });
};

export const resetPassword = async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired.');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  sendTokenCookie(res, user._id);
  sendSuccess(res, { message: 'Password reset successfully.', data: { user } });
};

export const changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect.');
  }
  if (req.body.currentPassword === req.body.newPassword) {
    throw new ApiError(400, 'New password must be different from the current password.');
  }
  user.password = req.body.newPassword;
  await user.save();

  sendTokenCookie(res, user._id);
  sendSuccess(res, { message: 'Password changed successfully.' });
};