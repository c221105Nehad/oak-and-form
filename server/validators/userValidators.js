import { body } from 'express-validator';
import { PHONE_REGEX } from './commonValidators.js';

export const profileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'),
  body('phone').optional({ values: 'falsy' }).trim().matches(PHONE_REGEX).withMessage('Invalid phone number'),
];

export const addressRules = (isUpdate = false) => {
  const f = (name) => (isUpdate ? body(name).optional() : body(name));
  return [
    f('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Full name is required'),
    f('phone').trim().matches(PHONE_REGEX).withMessage('A valid phone number is required'),
    f('address').trim().isLength({ min: 5, max: 250 }).withMessage('Address must be 5-250 characters'),
    f('city').trim().isLength({ min: 2, max: 80 }).withMessage('City is required'),
    f('area').trim().isLength({ min: 2, max: 80 }).withMessage('Area is required'),
    f('postalCode').trim().isLength({ min: 3, max: 12 }).withMessage('Postal code is required'),
    body('label').optional().trim().isLength({ max: 30 }),
    body('isDefault').optional().isBoolean().toBoolean(),
  ];
};