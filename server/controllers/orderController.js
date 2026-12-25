import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { str, pick, escapeRegex } from '../utils/helpers.js';
import { CUSTOMER_CANCELLABLE, ORDER_STATUSES, PAYMENT_STATUSES, PAYMENT_METHODS } from '../utils/constants.js';
import { createOrderFromCart, cancelOrder, changeOrderStatus, setPaymentStatus } from '../services/orderService.js';
import { isSslcommerzConfigured } from '../services/paymentService.js';
import { sendOrderConfirmationEmail } from '../services/emailService.js';

const ADDRESS_FIELDS = ['fullName', 'email', 'phone', 'address', 'city', 'area', 'postalCode', 'instructions'];

/* ---------------- Customer ---------------- */

export const createOrder = async (req, res) => {
  const { paymentMethod, addressId } = req.body;

  if (paymentMethod === 'sslcommerz' && !isSslcommerzConfigured()) {
    throw new ApiError(400, 'Online payment is currently unavailable. Please choose Cash on Delivery.');
  }

  let shippingAddress;
  if (addressId) {
    const saved = req.user.addresses.id(addressId);
    if (!saved) throw new ApiError(404, 'Saved address not found.');
    shippingAddress = {
      fullName: saved.fullName,
      email: req.user.email,
      phone: saved.phone,
      address: saved.address,
      city: saved.city,
      area: saved.area,
      postalCode: saved.postalCode,
      instructions: str(req.body.instructions),
    };
  } else {
    shippingAddress = pick(req.body.shippingAddress, ADDRESS_FIELDS);
    shippingAddress.email = shippingAddress.email || req.user.email;
  }

  const order = await createOrderFromCart({ user: req.user, shippingAddress, paymentMethod });
  if (paymentMethod === 'cod') sendOrderConfirmationEmail(order);

  sendSuccess(res, {
    status: 201,
    message: 'Order placed successfully.',
    data: {
      order,
      nextStep: paymentMethod === 'sslcommerz' ? 'POST /api/payments/sslcommerz/init' : 'confirmation',
    },
  });
};

export const listMyOrders = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 50 });
  const filter = { user: req.user._id };
  if (ORDER_STATUSES.includes(str(req.query.status))) filter.orderStatus = str(req.query.status);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .select('orderNumber items.name items.image items.quantity pricing orderStatus paymentStatus paymentMethod createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { orders }, pagination: buildPagination(total, page, limit) });
};

export const getMyOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found.');
  sendSuccess(res, { data: { order } });
};

export const cancelMyOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found.');
  if (!CUSTOMER_CANCELLABLE.includes(order.orderStatus)) {
    throw new ApiError(400, `Orders that are ${order.orderStatus.replaceAll('_', ' ')} can no longer be cancelled.`);
  }
  await cancelOrder(order, { reason: str(req.body.reason) || 'Cancelled by customer', actor: req.user._id });
  sendSuccess(res, {
    message: order.paymentStatus === 'paid'
      ? 'Order cancelled. Your payment will be refunded by our team.'
      : 'Order cancelled.',
    data: { order },
  });
};

/* ---------------- Admin ---------------- */

export const adminListOrders = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};

  if (ORDER_STATUSES.includes(str(req.query.status))) filter.orderStatus = str(req.query.status);
  if (PAYMENT_STATUSES.includes(str(req.query.paymentStatus))) filter.paymentStatus = str(req.query.paymentStatus);
  if (PAYMENT_METHODS.includes(str(req.query.paymentMethod))) filter.paymentMethod = str(req.query.paymentMethod);

  const search = str(req.query.search).slice(0, 100);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ orderNumber: rx }, { 'shippingAddress.fullName': rx }, { 'shippingAddress.email': rx }, { 'shippingAddress.phone': rx }];
  }

  const from = new Date(str(req.query.dateFrom));
  const to = new Date(str(req.query.dateTo));
  if (!Number.isNaN(from.getTime()) || !Number.isNaN(to.getTime())) {
    filter.createdAt = {};
    if (!Number.isNaN(from.getTime())) filter.createdAt.$gte = from;
    if (!Number.isNaN(to.getTime())) {
      to.setUTCHours(23, 59, 59, 999);
      filter.createdAt.$lte = to;
    }
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .select('orderNumber user pricing orderStatus paymentStatus paymentMethod createdAt shippingAddress.fullName shippingAddress.phone')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { orders }, pagination: buildPagination(total, page, limit) });
};

export const adminGetOrder = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone isActive');
  if (!order) throw new ApiError(404, 'Order not found.');
  sendSuccess(res, { data: { order } });
};

export const adminUpdateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  await changeOrderStatus(order, req.body.status, { actor: req.user._id, note: str(req.body.note) });
  sendSuccess(res, { message: `Order marked as ${order.orderStatus.replaceAll('_', ' ')}.`, data: { order } });
};

export const adminUpdatePaymentStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');
  await setPaymentStatus(order, req.body.paymentStatus, { actor: req.user._id });
  sendSuccess(res, { message: `Payment marked as ${order.paymentStatus}.`, data: { order } });
};