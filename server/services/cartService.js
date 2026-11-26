import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { PRODUCT_PRICING_FIELDS, buildSummary } from './pricingService.js';
import { assertPurchasable } from './inventoryService.js';

const same = (a, b) => String(a || '') === String(b || '');

export const getOrCreateCart = (userId) =>
  Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { items: [] } }, { upsert: true, new: true });

export const getCartSummary = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return buildSummary({ items: cart.items, couponCode: cart.couponCode, userId });
};

export const addItem = async (userId, { productId, variantId = null, quantity = 1 }) => {
  const product = await Product.findById(productId).select(PRODUCT_PRICING_FIELDS);
  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((i) => same(i.product, productId) && same(i.variantId, variantId));
  const newQty = (existing?.quantity || 0) + quantity;

  assertPurchasable(product, variantId, newQty);

  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: productId, variantId: variantId || null, quantity });
  await cart.save();
  return cart;
};

export const updateItem = async (userId, itemId, { quantity, variantId }) => {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) throw new ApiError(404, 'Cart item not found.');

  const product = await Product.findById(item.product).select(PRODUCT_PRICING_FIELDS);
  const targetVariant = variantId !== undefined ? variantId || null : item.variantId;
  let newQty = quantity ?? item.quantity;

  const duplicate = cart.items.find(
    (i) => !same(i._id, item._id) && same(i.product, item.product) && same(i.variantId, targetVariant)
  );
  if (duplicate) newQty += duplicate.quantity;

  assertPurchasable(product, targetVariant, newQty);

  if (duplicate) {
    duplicate.quantity = newQty;
    cart.items.pull(item._id);
  } else {
    item.variantId = targetVariant;
    item.quantity = newQty;
  }
  await cart.save();
  return cart;
};

export const removeItem = async (userId, itemId) => {
  const cart = await getOrCreateCart(userId);
  if (!cart.items.id(itemId)) throw new ApiError(404, 'Cart item not found.');
  cart.items.pull(itemId);
  await cart.save();
  return cart;
};

export const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  return cart;
};

/** Merges a guest (localStorage) cart into the user's server cart after login. */
export const mergeGuestItems = async (userId, items) => {
  const skipped = [];
  for (const item of items) {
    try {
      await addItem(userId, item);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      skipped.push({ productId: item.productId, message: err.message });
    }
  }
  return skipped;
};