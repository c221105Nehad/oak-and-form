import crypto from 'node:crypto';
import Cart from '../models/Cart.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { ORDER_TRANSITIONS } from '../utils/constants.js';
import { buildSummary } from './pricingService.js';
import { reserveStock, releaseStock } from './inventoryService.js';

const generateOrderNumber = () => {
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const suffix = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[crypto.randomInt(32)]).join('');
  return `OF-${stamp}-${suffix}`;
};

const releaseCoupon = (code) =>
  code ? Coupon.updateOne({ code, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } }) : null;

export const createOrderFromCart = async ({ user, shippingAddress, paymentMethod }) => {
  const cart = await Cart.findOne({ user: user._id });
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Your cart is empty.');

  const summary = await buildSummary({ items: cart.items, couponCode: cart.couponCode, userId: user._id });

  if (summary.issues.length > 0) {
    throw new ApiError(409, 'Some items in your cart are unavailable or out of stock. Please review your cart.', summary.issues);
  }
  if (summary.couponError) throw new ApiError(400, summary.couponError);

  await reserveStock(summary.items);

  if (summary.coupon) {
    const result = await Coupon.updateOne(
      {
        code: summary.coupon.code,
        $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }],
      },
      { $inc: { usedCount: 1 } }
    );
    if (result.modifiedCount !== 1) {
      await releaseStock(summary.items);
      throw new ApiError(409, 'This coupon has reached its usage limit.');
    }
  }

  const orderData = {
    user: user._id,
    items: summary.items.map((l) => ({
      product: l.product,
      variantId: l.variantId,
      name: l.name,
      slug: l.slug,
      sku: l.sku,
      image: l.image,
      variant: l.variant || undefined,
      unitPrice: l.unitPrice,
      originalUnitPrice: l.originalUnitPrice,
      quantity: l.quantity,
      lineTotal: l.lineTotal,
    })),
    shippingAddress,
    pricing: { subtotal: summary.subtotal, discount: summary.discount, shipping: summary.shipping, total: summary.total },
    coupon: summary.coupon || undefined,
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'pending',
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
  };

  try {
    let order;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await Order.create({ ...orderData, orderNumber: generateOrderNumber() });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.orderNumber && attempt < 2) continue;
        throw err;
      }
    }
    await Cart.updateOne({ _id: cart._id }, { $set: { items: [], couponCode: null } });
    return order;
  } catch (err) {
    await releaseStock(summary.items);
    await releaseCoupon(summary.coupon?.code);
    throw err;
  }
};

export const cancelOrder = async (order, { reason = '', actor = null } = {}) => {
  if (order.orderStatus === 'cancelled') throw new ApiError(400, 'Order is already cancelled.');
  if (['shipped', 'out_for_delivery', 'delivered'].includes(order.orderStatus)) {
    throw new ApiError(400, `Orders that are ${order.orderStatus.replaceAll('_', ' ')} cannot be cancelled.`);
  }

  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.cancellationReason = reason;
  order.statusHistory.push({ status: 'cancelled', note: reason, changedBy: actor });
  await order.save();

  await releaseStock(order.items);
  await releaseCoupon(order.coupon?.code);
  return order;
};

export const changeOrderStatus = async (order, status, { actor = null, note = '' } = {}) => {
  if (order.orderStatus === status) throw new ApiError(400, `Order is already ${status}.`);
  const allowed = ORDER_TRANSITIONS[order.orderStatus] || [];
  if (!allowed.includes(status)) {
    throw new ApiError(400, `Cannot change order from "${order.orderStatus}" to "${status}".`);
  }
  if (status === 'cancelled') return cancelOrder(order, { reason: note || 'Cancelled by admin', actor });

  if (order.paymentMethod === 'sslcommerz' && order.paymentStatus !== 'paid') {
    throw new ApiError(400, 'Online payment has not been verified for this order yet.');
  }

  order.orderStatus = status;
  order.statusHistory.push({ status, note, changedBy: actor });

  if (status === 'delivered') {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'cod' && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.payment.paidAt = new Date();
    }
  }
  await order.save();
  return order;
};

export const setPaymentStatus = async (order, paymentStatus, { actor = null } = {}) => {
  if (paymentStatus === 'refunded') {
    if (order.paymentStatus !== 'paid') throw new ApiError(400, 'Only paid orders can be refunded.');
  } else if (paymentStatus === 'paid') {
    if (order.paymentMethod !== 'cod') {
      throw new ApiError(400, 'Online payments can only be marked paid through gateway verification.');
    }
    if (order.paymentStatus === 'paid') throw new ApiError(400, 'Order is already paid.');
    if (order.orderStatus === 'cancelled') throw new ApiError(400, 'Cancelled orders cannot be marked paid.');
    order.payment.paidAt = new Date();
  } else {
    throw new ApiError(400, 'Unsupported payment status change.');
  }

  order.paymentStatus = paymentStatus;
  order.statusHistory.push({ status: order.orderStatus, note: `Payment status set to ${paymentStatus}`, changedBy: actor });
  await order.save();
  return order;
};

export const cancelExpiredOnlineOrders = async (maxAgeMinutes = 60) => {
  const cutoff = new Date(Date.now() - maxAgeMinutes * 60 * 1000);
  const stale = await Order.find({
    paymentMethod: 'sslcommerz',
    paymentStatus: { $in: ['pending', 'failed'] },
    orderStatus: 'pending',
    createdAt: { $lt: cutoff },
  }).limit(50);

  for (const order of stale) {
    try {
      await cancelOrder(order, { reason: 'Online payment was not completed in time.' });
    } catch (err) {
      console.error(`Could not expire order ${order.orderNumber}:`, err.message);
    }
  }
  return stale.length;
};