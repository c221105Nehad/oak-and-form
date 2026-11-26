import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production' || env.cookieSameSite === 'none',
  sameSite: env.cookieSameSite,
  path: '/',
  ...(maxAge && { maxAge }),
});

export const sendTokenCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  const { exp } = jwt.decode(token);
  res.cookie('token', token, cookieOptions(exp * 1000 - Date.now()));
};

export const clearTokenCookie = (res) => res.clearCookie('token', cookieOptions());