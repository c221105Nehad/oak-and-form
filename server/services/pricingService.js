import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { round2 } from '../utils/helpers.js';
import { CURRENCY } from '../utils/constants.js';

export const PRODUCT_PRICING_FIELDS =
  'name slug sku price discountPercent finalPrice images mainImage variants stockQuantity isActive';

export const getVariant = (product, variantId) => (variantId ? product.variants.id(variantId) : null);

export const getUnitPricing = (product, variant) => {
  const base = product.price + (variant?.priceAdjustment || 0);
  return {
    originalUnitPrice: round2(base),
    unitPrice: round2(base * (1 - (product.discountPercent || 0) / 100)),
  };
};

export const getAvailableStock = (product, variant) =>
  product.variants.length ? (variant ? variant.stock : 0) : product.stockQuantity;

/**
 * Resolves raw cart-like items ({ _id?, product, variantId, quantity }) into priced lines.
 * Prices always come from the database, never from the client.
 */
export const resolveLines = async (rawItems) => {
  const ids = [...new Set(rawItems.map((i) => String(i.product)))];
  const products = await Product.find({ _id: { $in: ids } }).select(PRODUCT_PRICING_FIELDS);
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const lines = [];
  const issues = [];

  for (const raw of rawItems) {
    const itemId = raw._id ? String(raw._id) : null;
    const product = byId.get(String(raw.product));

    if (!product || !product.isActive) {
      issues.push({ itemId, product: String(raw.product), type: 'unavailable', message: 'This product is no longer available.' });
      continue;
    }

    const variant = getVariant(product, raw.variantId);
    if (product.variants.length && !variant) {
      issues.push({ itemId, product: String(product._id), type: 'variant', message: `Please select an option for ${product.name}.` });
      continue;
    }

    const available = getAvailableStock(product, variant);
    const { unitPrice, originalUnitPrice } = getUnitPricing(product, variant);

    if (available < raw.quantity) {
      issues.push({
        itemId,
        product: String(product._id),
        type: available === 0 ? 'out_of_stock' : 'insufficient_stock',
        message: available === 0 ? `${product.name} is out of stock.` : `Only ${available} of ${product.name} available.`,
        available,
      });
    }

    lines.push({
      itemId,
      product: product._id,
      variantId: variant?._id || null,
      name: product.name,
      slug: product.slug,
      sku: variant?.sku || product.sku,
      image: variant?.image || product.mainImage,
      variant: variant
        ? { color: variant.color, size: variant.size, material: variant.material, finish: variant.finish }
        : null,
      unitPrice,
      originalUnitPrice,
      quantity: raw.quantity,
      lineTotal: round2(unitPrice * raw.quantity),
      availableStock: available,
      stockIssue: available < raw.quantity,
    });
  }

  return { lines, issues };
};

export const calculateShipping = (amountAfterDiscount, hasItems) => {
  if (!hasItems) return 0;
  return amountAfterDiscount >= env.shipping.freeThreshold ? 0 : env.shipping.flatRate;
};

export const validateCoupon = async ({ code, subtotal, userId = null }) => {
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon) throw new ApiError(404, 'Invalid coupon code.');
  coupon.assertUsable(subtotal);

  if (userId && coupon.perUserLimit) {
    const used = await Order.countDocuments({
      user: userId,
      'coupon.code': coupon.code,
      orderStatus: { $ne: 'cancelled' },
    });
    if (used >= coupon.perUserLimit) {
      throw new ApiError(400, 'You have already used this coupon the maximum number of times.');
    }
  }
  return { coupon, discount: coupon.calculateDiscount(subtotal) };
};

export const buildSummary = async ({ items, couponCode = null, userId = null }) => {
  const { lines, issues } = await resolveLines(items);
  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));

  let coupon = null;
  let discount = 0;
  let couponError = null;

  if (couponCode && subtotal > 0) {
    try {
      const result = await validateCoupon({ code: couponCode, subtotal, userId });
      discount = result.discount;
      coupon = {
        code: result.coupon.code,
        discountType: result.coupon.discountType,
        discountValue: result.coupon.discountValue,
        amount: discount,
      };
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      couponError = err.message;
    }
  }

  const shipping = calculateShipping(round2(subtotal - discount), lines.length > 0);

  return {
    items: lines,
    issues,
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
    subtotal,
    discount,
    shipping,
    total: round2(subtotal - discount + shipping),
    coupon,
    couponError,
    freeShippingThreshold: env.shipping.freeThreshold,
    currency: CURRENCY,
  };
};