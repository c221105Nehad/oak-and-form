import nodemailer from 'nodemailer';
import env from '../config/env.js';

const { smtp } = env;
const transporter =
  smtp.host && smtp.user && smtp.pass
    ? nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        auth: { user: smtp.user, pass: smtp.pass },
      })
    : null;

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const bdt = (n) => `BDT ${Number(n).toLocaleString('en-US')}`;

/** Never throws. Returns true only if the email was actually handed to the SMTP server. */
export const sendEmail = async ({ to, subject, html }) => {
  if (!to) return false;
  if (!transporter) {
    console.warn(`[email] SMTP is not configured. "${subject}" to ${to} was NOT sent.`);
    return false;
  }
  try {
    await transporter.sendMail({ from: smtp.from, to, subject, html });
    return true;
  } catch (err) {
    console.error('[email] Failed to send:', err.message);
    return false;
  }
};

export const sendPasswordResetEmail = (user, resetUrl) =>
  sendEmail({
    to: user.email,
    subject: 'Reset your Oak & Form password',
    html: `<p>Hi ${esc(user.name)},</p>
      <p>We received a request to reset your password. This link is valid for 30 minutes:</p>
      <p><a href="${esc(resetUrl)}">Reset password</a></p>
      <p>If you did not request this, you can ignore this email.</p>`,
  });

export const sendOrderConfirmationEmail = (order) => {
  const rows = order.items
    .map((i) => `<tr><td>${esc(i.name)}</td><td>${i.quantity}</td><td>${bdt(i.lineTotal)}</td></tr>`)
    .join('');
  return sendEmail({
    to: order.shippingAddress.email,
    subject: `Order ${order.orderNumber} confirmed`,
    html: `<h2>Thank you for your order</h2>
      <p>Order number: <strong>${esc(order.orderNumber)}</strong></p>
      <table cellpadding="6"><tr><th align="left">Item</th><th>Qty</th><th>Total</th></tr>${rows}</table>
      <p>Subtotal: ${bdt(order.pricing.subtotal)}<br/>Discount: ${bdt(order.pricing.discount)}<br/>
      Shipping: ${bdt(order.pricing.shipping)}<br/><strong>Total: ${bdt(order.pricing.total)}</strong></p>
      <p>Payment method: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online payment'}</p>`,
  });
};

export const sendContactNotification = (message) =>
  sendEmail({
    to: smtp.contactReceiver,
    subject: `New contact message: ${message.subject}`,
    html: `<p><strong>${esc(message.name)}</strong> (${esc(message.email)}${message.phone ? `, ${esc(message.phone)}` : ''})</p>
      <p>${esc(message.message)}</p>`,
  });