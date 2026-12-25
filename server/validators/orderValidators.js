import { body } from 'express-validator';
import { ORDER_STATUSES, PAYMENT_METHODS } from '../utils/constants.js';
import { PHONE_REGEX } from './commonValidators.js';

const needsAddress = (value, { req }) => !req.body.addressId;

export const createOrderRules = [
  body('paymentMethod').isIn(PAYMENT_METHODS).withMessage('Invalid payment method'),
  body('addressId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid saved address'),
  body('instructions').optional().isString().trim().isLength({ max: 300 }),
  body('shippingAddress').if(needsAddress).isObject().withMessage('Shipping address is required'),
  body('shippingAddress.fullName').if(needsAddress).trim().isLength({ min: 2, max: 80 }).withMessage('Full name is required'),
  body('shippingAddress.email').if(needsAddress).optional({ values: 'falsy' }).trim().isEmail().withMessage('Invalid email'),
  body('shippingAddress.phone').if(needsAddress).trim().matches(PHONE_REGEX).withMessage('A valid phone number is required'),
  body('shippingAddress.address').if(needsAddress).trim().isLength({ min: 5, max: 250 }).withMessage('Address is required'),
  body('shippingAddress.city').if(needsAddress).trim().isLength({ min: 2, max: 80 }).withMessage('City is required'),
  body('shippingAddress.area').if(needsAddress).trim().isLength({ min: 2, max: 80 }).withMessage('Area is required'),
  body('shippingAddress.postalCode').if(needsAddress).trim().isLength({ min: 3, max: 12 }).withMessage('Postal code is required'),
  body('shippingAddress.instructions').if(needsAddress).optional().isString().trim().isLength({ max: 300 }),
];

export const cancelOrderRules = [body('reason').optional().isString().trim().isLength({ max: 300 })];

export const orderStatusRules = [
  body('status').isIn(ORDER_STATUSES).withMessage('Invalid order status'),
  body('note').optional().isString().trim().isLength({ max: 300 }),
];

export const paymentStatusRules = [
  body('paymentStatus').isIn(['paid', 'refunded']).withMessage('paymentStatus must be "paid" or "refunded"'),
];

export const initPaymentRules = [body('orderId').isMongoId().withMessage('Invalid order')];