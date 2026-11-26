import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { MAX_QTY_PER_ITEM } from '../utils/constants.js';
import { getAvailableStock } from './pricingService.js';

// Aggregation stage that computes total stock for products with or without variants.
export const totalStockStage = {
  $addFields: {
    totalStock: {
      $cond: [
        { $gt: [{ $size: { $ifNull: ['$variants', []] } }, 0] },
        { $sum: '$variants.stock' },
        '$stockQuantity',
      ],
    },
  },
};

export const assertPurchasable = (product, variantId, quantity) => {
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found or unavailable.');

  let variant = null;
  if (product.variants.length) {
    variant = variantId ? product.variants.id(variantId) : null;
    if (!variant) throw new ApiError(400, 'Please select a valid product option.');
  } else if (variantId) {
    throw new ApiError(400, 'This product has no selectable options.');
  }

  const available = getAvailableStock(product, variant);
  if (quantity > available) {
    throw new ApiError(409, available === 0 ? 'This item is out of stock.' : `Only ${available} left in stock.`);
  }
  if (quantity > MAX_QTY_PER_ITEM) {
    throw new ApiError(400, `You can order at most ${MAX_QTY_PER_ITEM} units of an item at a time.`);
  }
  return variant;
};

/** Atomically decrements stock for every line. Rolls back everything if one line fails. */
export const reserveStock = async (lines) => {
  const reserved = [];
  try {
    for (const line of lines) {
      const filter = { _id: line.product, isActive: true };
      let update;
      if (line.variantId) {
        filter.variants = { $elemMatch: { _id: line.variantId, stock: { $gte: line.quantity } } };
        update = { $inc: { 'variants.$.stock': -line.quantity, soldCount: line.quantity } };
      } else {
        filter.stockQuantity = { $gte: line.quantity };
        update = { $inc: { stockQuantity: -line.quantity, soldCount: line.quantity } };
      }
      const result = await Product.updateOne(filter, update);
      if (result.modifiedCount !== 1) {
        throw new ApiError(409, `Insufficient stock for ${line.name}. Please review your cart.`);
      }
      reserved.push(line);
    }
  } catch (err) {
    await releaseStock(reserved);
    throw err;
  }
};

export const releaseStock = async (items) => {
  for (const item of items) {
    const filter = { _id: item.product };
    const inc = { soldCount: -item.quantity };
    if (item.variantId) {
      filter['variants._id'] = item.variantId;
      inc['variants.$.stock'] = item.quantity;
    } else {
      inc.stockQuantity = item.quantity;
    }
    await Product.updateOne(filter, { $inc: inc });
  }
};