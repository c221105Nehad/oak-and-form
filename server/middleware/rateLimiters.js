import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message },
  });

export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests. Please try again later.');
export const authLimiter = make(15 * 60 * 1000, 20, 'Too many attempts. Please try again in 15 minutes.');
export const formLimiter = make(60 * 60 * 1000, 10, 'Too many submissions. Please try again later.');