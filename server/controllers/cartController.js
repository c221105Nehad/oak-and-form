import Cart from '../models/Cart.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { buildSummary, validateCoupon } from '../services/pricingService.js';
import {
  getCartSummary, getOrCreateCart, addItem, updateItem, removeItem, clearCart, mergeGuestItems,
} from '../services/cartService.js';

const respond = async (req, res, message, status = 200) =>
  sendSuccess(res, { status, message, data: { cart: await getCartSummary(req.user._id) } });

const toRaw = (items) =>
  items.map((i) => ({ product: i.productId, variantId: i.variantId || null, quantity: i.quantity }));

export const getCart = (req, res) => respond(req, res);

export const addToCart = async (req, res) => {
  await addItem(req.user._id, req.body);
  await respond(req, res, 'Added to cart.', 201);
};

export const updateCartItem = async (req, res) => {
  await updateItem(req.user._id, req.params.itemId, req.body);
  await respond(req, res, 'Cart updated.');
};

export const removeCartItem = async (req, res) => {
  await removeItem(req.user._id, req.params.itemId);
  await respond(req, res, 'Item removed.');
};

export const emptyCart = async (req, res) => {
  await clearCart(req.user._id);
  await respond(req, res, 'Cart cleared.');
};

export const applyCoupon = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const base = await buildSummary({ items: cart.items, couponCode: null, userId: req.user._id });
  const { coupon } = await validateCoupon({ code: req.body.code, subtotal: base.subtotal, userId: req.user._id });
  await Cart.updateOne({ _id: cart._id }, { $set: { couponCode: coupon.code } });
  await respond(req, res, 'Coupon applied.');
};

export const removeCoupon = async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { couponCode: null } });
  await respond(req, res, 'Coupon removed.');
};

export const mergeCart = async (req, res) => {
  const skipped = await mergeGuestItems(req.user._id, req.body.items);
  sendSuccess(res, {
    message: skipped.length ? 'Cart merged. Some items could not be added.' : 'Cart merged.',
    data: { cart: await getCartSummary(req.user._id), skipped },
  });
};

/** Public: prices a guest (localStorage) cart entirely on the server. */
export const priceGuestCart = async (req, res) => {
  const summary = await buildSummary({
    items: toRaw(req.body.items),
    couponCode: req.body.couponCode || null,
    userId: req.user?._id || null,
  });
  sendSuccess(res, { data: { cart: summary } });
};