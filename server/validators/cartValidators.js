import { body } from 'express-validator';
import { MAX_QTY_PER_ITEM } from '../utils/constants.js';

const qty = (optional) => {
  const chain = body('quantity');
  return (optional ? chain.optional() : chain)
    .isInt({ min: 1, max: MAX_QTY_PER_ITEM })
    .withMessage(`Quantity must be between 1 and ${MAX_QTY_PER_ITEM}`)
    .toInt();
};
const variant = body('variantId').optional({ nullable: true }).isMongoId().withMessage('Invalid variant');

export const addItemRules = [body('productId').isMongoId().withMessage('Invalid product'), variant, qty(true)];
export const updateItemRules = [variant, qty(true)];

export const couponRules = [body('code').isString().trim().isLength({ min: 3, max: 30 }).withMessage('Enter a coupon code')];

export const itemsListRules = [
  body('items').isArray({ min: 1, max: 50 }).withMessage('items must be a non-empty array'),
  body('items.*.productId').isMongoId().withMessage('Invalid product'),
  body('items.*.variantId').optional({ nullable: true }).isMongoId().withMessage('Invalid variant'),
  body('items.*.quantity').isInt({ min: 1, max: MAX_QTY_PER_ITEM }).toInt(),
];

export const priceRules = [
  ...itemsListRules,
  body('couponCode').optional({ values: 'falsy' }).isString().trim().isLength({ max: 30 }),
];