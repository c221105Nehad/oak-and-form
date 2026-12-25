import { body } from 'express-validator';
import { PHONE_REGEX } from './commonValidators.js';

export const contactRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('A valid email is required').customSanitizer((v) => v.toLowerCase()),
  body('phone').optional({ values: 'falsy' }).trim().matches(PHONE_REGEX).withMessage('Invalid phone number'),
  body('subject').trim().isLength({ min: 3, max: 120 }).withMessage('Subject must be 3-120 characters'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10-2000 characters'),
];

export const newsletterRules = [
  body('email').trim().isEmail().withMessage('A valid email is required').customSanitizer((v) => v.toLowerCase()),
];

export const customerStatusRules = [body('isActive').isBoolean().withMessage('isActive must be true or false').toBoolean()];
export const roleRules = [body('role').isIn(['customer', 'admin']).withMessage('Invalid role')];

export const stockAdjustRules = [
  body('variantId').optional({ nullable: true }).isMongoId(),
  body('quantity').optional().isInt({ min: 0 }).toInt(),
  body('adjustment').optional().isInt().toInt(),
  body().custom((value) => {
    const hasQuantity = value.quantity !== undefined;
    const hasAdjustment = value.adjustment !== undefined;
    if (hasQuantity === hasAdjustment) throw new Error('Provide either "quantity" (set) or "adjustment" (change), not both');
    return true;
  }),
];