import { body } from 'express-validator';
import { FURNITURE_STYLES, ROOM_TYPES } from '../utils/constants.js';

export const productRules = (isUpdate = false) => {
  const f = (name) => (isUpdate ? body(name).optional() : body(name));
  return [
    f('name').isString().trim().isLength({ min: 2, max: 150 }).withMessage('Name must be 2-150 characters'),
    f('description').isString().trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10-5000 characters'),
    body('shortDescription').optional().isString().trim().isLength({ max: 300 }),
    f('sku').isString().trim().isLength({ min: 2, max: 40 }).withMessage('SKU is required'),
    f('category').isMongoId().withMessage('A valid category is required'),
    f('price').isFloat({ gt: 0 }).withMessage('Price must be greater than 0').toFloat(),
    body('discountPercent').optional().isFloat({ min: 0, max: 90 }).withMessage('Discount must be 0-90%').toFloat(),
    body('stockQuantity').optional().isInt({ min: 0 }).toInt(),
    body('lowStockThreshold').optional().isInt({ min: 0 }).toInt(),
    body('images').optional().isArray({ max: 12 }).withMessage('At most 12 images'),
    body('images.*.url').isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Image URL is invalid'),
    body('images.*.publicId').optional().isString(),
    body('materials').optional().isArray({ max: 20 }),
    body('materials.*').isString().trim().isLength({ min: 1, max: 60 }),
    body('colors').optional().isArray({ max: 20 }),
    body('colors.*.name').isString().trim().notEmpty().withMessage('Color name is required'),
    body('colors.*.hex').optional({ values: 'falsy' }).matches(/^#[0-9a-fA-F]{3,8}$/).withMessage('Invalid color hex'),
    body('finishes').optional().isArray({ max: 20 }),
    body('finishes.*').isString().trim().isLength({ min: 1, max: 60 }),
    body('furnitureStyle').optional().isIn(FURNITURE_STYLES).withMessage('Invalid furniture style'),
    body('roomTypes').optional().isArray(),
    body('roomTypes.*').isIn(ROOM_TYPES).withMessage('Invalid room type'),
    body('dimensions.length').optional().isFloat({ gt: 0 }).toFloat(),
    body('dimensions.width').optional().isFloat({ gt: 0 }).toFloat(),
    body('dimensions.height').optional().isFloat({ gt: 0 }).toFloat(),
    body('weight.value').optional().isFloat({ gt: 0 }).toFloat(),
    body('attributes.seatingCapacity').optional().isInt({ min: 1, max: 30 }).toInt(),
    body('variants').optional().isArray({ max: 50 }),
    body('variants.*.sku').isString().trim().notEmpty().withMessage('Variant SKU is required'),
    body('variants.*.stock').optional().isInt({ min: 0 }).toInt(),
    body('variants.*.priceAdjustment').optional().isFloat().toFloat(),
    body('isFeatured').optional().isBoolean().toBoolean(),
    body('isActive').optional().isBoolean().toBoolean(),
  ];
};