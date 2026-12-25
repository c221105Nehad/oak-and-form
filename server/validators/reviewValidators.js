import { body } from 'express-validator';

export const createReviewRules = [
  body('productId').isMongoId().withMessage('Invalid product'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5').toInt(),
  body('title').optional().isString().trim().isLength({ max: 100 }),
  body('comment').isString().trim().isLength({ min: 5, max: 1000 }).withMessage('Review must be 5-1000 characters'),
];

export const updateReviewRules = [
  body('rating').optional().isInt({ min: 1, max: 5 }).toInt(),
  body('title').optional().isString().trim().isLength({ max: 100 }),
  body('comment').optional().isString().trim().isLength({ min: 5, max: 1000 }),
];