import crypto from 'node:crypto';
import env from '../config/env.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { CURRENCY } from '../utils/constants.js';
import { sendOrderConfirmationEmail } from './emailService.js';

const { storeId, storePassword, isLive } = env.sslcommerz;
const baseUrl = isLive ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';

export const isSslcommerzConfigured = () => Boolean(storeId && storePassword);

export const createSslcommerzSession = async (order) => {
  const tranId = `${order.orderNumber}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const ship = order.shippingAddress;
  const callback = (name) => `${env.serverUrl}/api/payments/sslcommerz/${name}`;

  const body = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePassword,
    total_amount: order.pricing.total.toFixed(2),
    currency: CURRENCY,
    tran_id: tranId,
    success_url: callback('success'),
    fail_url: callback('fail'),
    cancel_url: callback('cancel'),
    ipn_url: callback('ipn'),
    shipping_method: 'Courier',
    product_name: `Oak & Form order ${order.orderNumber}`,
    product_category: 'Furniture',
    product_profile: 'physical-goods',
    num_of_item: String(order.items.reduce((n, i) => n + i.quantity, 0)),
    cus_name: ship.fullName,
    cus_email: ship.email,
    cus_add1: ship.address,
    cus_city: ship.city,
    cus_postcode: ship.postalCode,
    cus_country: 'Bangladesh',
    cus_phone: ship.phone,
    ship_name: ship.fullName,
    ship_add1: ship.address,
    ship_city: ship.city,
    ship_postcode: ship.postalCode,
    ship_country: 'Bangladesh',
    value_a: String(order._id),
  });

  let data;
  try {
    const response = await fetch(`${baseUrl}/gwprocess/v4/api.php`, { method: 'POST', body });
    data = await response.json();
  } catch {
    throw new ApiError(502, 'Could not reach the payment gateway. Please try again.');
  }

  if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
    throw new ApiError(502, data.failedreason || 'The payment gateway rejected the request.');
  }
  return { tranId, gatewayUrl: data.GatewayPageURL };
};

const validateWithGateway = async (valId) => {
  const params = new URLSearchParams({ val_id: valId, store_id: storeId, store_passwd: storePassword, format: 'json' });
  const response = await fetch(`${baseUrl}/validator/api/validationserverAPI.php?${params}`);
  return response.json();
};

/**
 * Verifies a payment with the gateway (never trusts the browser redirect) and marks the order paid.
 * Idempotent: safe to call from both the success redirect and the IPN.
 */
export const finalizePayment = async ({ tranId, valId }) => {
  if (!tranId) return { order: null, success: false };

  const order = await Order.findOne({ 'payment.transactionId': tranId });
  if (!order) return { order: null, success: false };
  if (order.paymentStatus === 'paid') return { order, success: true };
  if (!valId) return { order, success: false };

  let data;
  try {
    data = await validateWithGateway(valId);
  } catch {
    return { order, success: false };
  }

  const statusOk = ['VALID', 'VALIDATED'].includes(data.status);
  const amount = parseFloat(data.currency_amount || data.amount);
  const amountOk = Number.isFinite(amount) && Math.abs(amount - order.pricing.total) < 0.01;
  const currency = data.currency_type || data.currency;
  const currencyOk = !currency || currency === CURRENCY;

  if (!statusOk || data.tran_id !== tranId || !amountOk || !currencyOk) {
    await Order.updateOne(
      { _id: order._id, paymentStatus: { $ne: 'paid' } },
      { $set: { paymentStatus: 'failed', 'payment.rawStatus': String(data.status || 'INVALID') } }
    );
    return { order, success: false };
  }

  // Atomic claim so the redirect and the IPN cannot both process the same payment.
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: { $ne: 'paid' } },
    {
      $set: {
        paymentStatus: 'paid',
        'payment.valId': valId,
        'payment.bankTransactionId': data.bank_tran_id,
        'payment.cardType': data.card_type,
        'payment.paidAt': new Date(),
        'payment.rawStatus': data.status,
      },
    },
    { new: true }
  );
  if (!claimed) return { order, success: true };

  if (claimed.orderStatus === 'pending') {
    claimed.orderStatus = 'confirmed';
    claimed.statusHistory.push({ status: 'confirmed', note: 'Payment verified' });
    await claimed.save();
    sendOrderConfirmationEmail(claimed);
  } else if (claimed.orderStatus === 'cancelled') {
    claimed.statusHistory.push({ status: 'cancelled', note: 'Payment received after cancellation. Refund required.' });
    await claimed.save();
  }
  return { order: claimed, success: true };
};

export const recordUnsuccessfulPayment = async (tranId, { markFailed }) => {
  if (!tranId) return null;
  const filter = { 'payment.transactionId': tranId, paymentStatus: { $ne: 'paid' } };
  if (markFailed) {
    return Order.findOneAndUpdate(filter, { $set: { paymentStatus: 'failed' } }, { new: true });
  }
  return Order.findOne(filter);
};