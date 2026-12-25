import { body } from 'express-validator';

export const couponRules = (isUpdate = false) => {
  const f = (name) => (isUpdate ? body(name).optional() : body(name));
  return [
    f('code').isString().trim().matches(/^[A-Za-z0-9_-]{3,30}$/).withMessage('Code must be 3-30 letters, numbers, - or _'),
    body('description').optional().isString().trim().isLength({ max: 200 }),
    f('discountType').isIn(['percentage', 'fixed']).withMessage('Invalid discount type'),
    f('discountValue').isFloat({ gt: 0 }).withMessage('Discount value must be greater than 0').toFloat(),
    body('maxDiscountAmount').optional({ nullable: true }).isFloat({ min: 0 }).toFloat(),
    body('minOrderValue').optional().isFloat({ min: 0 }).toFloat(),
    body('usageLimit').optional({ nullable: true }).isInt({ min: 1 }).toInt(),
    body('perUserLimit').optional().isInt({ min: 1 }).toInt(),
    body('startsAt').optional({ nullable: true }).isISO8601().toDate(),
    body('expiresAt').optional({ nullable: true }).isISO8601().toDate(),
    body('isActive').optional().isBoolean().toBoolean(),
  ];
};

export const previewCouponRules = [
  body('code').isString().trim().isLength({ min: 3, max: 30 }).withMessage('Enter a coupon code'),
  body('subtotal').isFloat({ gt: 0 }).withMessage('subtotal is required').toFloat(),
];