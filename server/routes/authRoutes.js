import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import {
  registerRules, loginRules, forgotPasswordRules, resetPasswordRules, changePasswordRules,
} from '../validators/authValidators.js';
import {
  register, login, logout, getMe, forgotPassword, resetPassword, changePassword,
} from '../controllers/authController.js';

const router = Router();

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPasswordRules, validate, resetPassword);
router.patch('/change-password', protect, changePasswordRules, validate, changePassword);

export default router;