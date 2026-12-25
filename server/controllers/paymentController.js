import env from '../config/env.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { str } from '../utils/helpers.js';
import {
  isSslcommerzConfigured, createSslcommerzSession, finalizePayment, recordUnsuccessfulPayment,
} from '../services/paymentService.js';

const clientResult = (status, orderId) =>
  `${env.clientUrl}/payment-result?status=${status}${orderId ? `&orderId=${orderId}` : ''}`;

export const getPaymentMethods = (req, res) =>
  sendSuccess(res, {
    data: { cod: true, sslcommerz: isSslcommerzConfigured(), sandbox: !env.sslcommerz.isLive },
  });

export const initSslcommerzPayment = async (req, res) => {
  if (!isSslcommerzConfigured()) {
    throw new ApiError(503, 'Online payment is not configured on this server. Set the SSLCZ_* environment variables.');
  }
  const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found.');
  if (order.paymentMethod !== 'sslcommerz') throw new ApiError(400, 'This order is not an online-payment order.');
  if (order.paymentStatus === 'paid') throw new ApiError(400, 'This order is already paid.');
  if (order.orderStatus === 'cancelled') throw new ApiError(400, 'This order has been cancelled.');

  const { tranId, gatewayUrl } = await createSslcommerzSession(order);
  order.payment.transactionId = tranId;
  order.paymentStatus = 'pending';
  await order.save();
  sendSuccess(res, { data: { gatewayUrl } });
};

// The gateway sends the customer's browser back here with a POST. The result is verified
// server-to-server with the gateway before anything is marked as paid.
export const sslcommerzSuccess = async (req, res) => {
  const { order, success } = await finalizePayment({ tranId: str(req.body.tran_id), valId: str(req.body.val_id) });
  res.redirect(303, clientResult(success ? 'success' : 'failed', order?._id));
};

export const sslcommerzFail = async (req, res) => {
  const order = await recordUnsuccessfulPayment(str(req.body.tran_id), { markFailed: true });
  res.redirect(303, clientResult('failed', order?._id));
};

export const sslcommerzCancel = async (req, res) => {
  const order = await recordUnsuccessfulPayment(str(req.body.tran_id), { markFailed: false });
  res.redirect(303, clientResult('cancelled', order?._id));
};

export const sslcommerzIpn = async (req, res) => {
  await finalizePayment({ tranId: str(req.body.tran_id), valId: str(req.body.val_id) });
  res.status(200).send('OK');
};