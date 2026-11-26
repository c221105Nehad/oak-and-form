import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

const getUserFromRequest = async (req) => {
  const token = req.cookies?.token;
  if (!token) return null;

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    return null;
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) return null;
  if (user.passwordChangedAt && decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) return null;
  return user;
};

export const protect = async (req, res, next) => {
  const user = await getUserFromRequest(req);
  if (!user) throw new ApiError(401, 'Authentication required. Please log in.');
  req.user = user;
  next();
};

export const optionalAuth = async (req, res, next) => {
  req.user = await getUserFromRequest(req);
  next();
};

export const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to perform this action.');
  }
  next();
};