import mongoose from 'mongoose';
import { ORDER_STATUSES, PAYMENT_STATUSES, PAYMENT_METHODS } from '../utils/constants.js';

const { Schema } = mongoose;

const orderItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: Schema.Types.ObjectId, default: null },
  name: { type: String, required: true },
  slug: String,
  sku: String,
  image: String,
  variant: { color: String, size: String, material: String, finish: String },
  unitPrice: { type: Number, required: true, min: 0 },
  originalUnitPrice: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  lineTotal: { type: Number, required: true, min: 0 },
});

const shippingSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], validate: (v) => v.length > 0 },
    shippingAddress: { type: shippingSchema, required: true },
    pricing: {
      subtotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      shipping: { type: Number, default: 0 },
      total: { type: Number, required: true },
    },
    coupon: { code: String, discountType: String, discountValue: Number, amount: Number },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'pending' },
    payment: {
      transactionId: String,
      valId: String,
      bankTransactionId: String,
      cardType: String,
      paidAt: Date,
      rawStatus: String,
    },
    orderStatus: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    statusHistory: [
      new Schema(
        {
          status: String,
          note: { type: String, default: '' },
          changedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
          at: { type: Date, default: Date.now },
        },
        { _id: false }
      ),
    ],
    cancelledAt: Date,
    cancellationReason: String,
    deliveredAt: Date,
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ orderStatus: 1, paymentStatus: 1 });
orderSchema.index({ 'payment.transactionId': 1 }, { sparse: true });

export default mongoose.model('Order', orderSchema);