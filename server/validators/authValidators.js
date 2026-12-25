import { body, param } from 'express-validator';
import { PHONE_REGEX } from './commonValidators.js';

const passwordRule = (field = 'password') =>
  body(field)
    .isString().withMessage('Password is required')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number');

const emailRule = body('email')
  .trim()
  .isEmail().withMessage('A valid email is required')
  .customSanitizer((v) => v.toLowerCase());

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  emailRule,
  passwordRule(),
  body('phone').optional({ values: 'falsy' }).trim().matches(PHONE_REGEX).withMessage('Invalid phone number'),
];

export const loginRules = [emailRule, body('password').isString().notEmpty().withMessage('Password is required')];

export const forgotPasswordRules = [emailRule];

export const resetPasswordRules = [
  param('token').isHexadecimal().isLength({ min: 64, max: 64 }).withMessage('Invalid reset token'),
  passwordRule(),
];

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  passwordRule('newPassword'),
];