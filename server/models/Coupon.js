import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';
import { round2 } from '../utils/helpers.js';

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9_-]{3,30}$/, 'Code must be 3-30 letters, numbers, - or _'],
    },
    description: { type: String, trim: true, maxlength: 200, default: '' },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 0.01 },
    maxDiscountAmount: { type: Number, default: null, min: 0 },
    minOrderValue: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, default: null, min: 1 },
    perUserLimit: { type: Number, default: 1, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.pre('validate', function () {
  if (this.discountType === 'percentage' && this.discountValue > 100) {
    this.invalidate('discountValue', 'Percentage discount cannot exceed 100');
  }
});

couponSchema.methods.assertUsable = function (subtotal) {
  const now = new Date();
  if (!this.isActive) throw new ApiError(400, 'This coupon is not active.');
  if (this.startsAt && now < this.startsAt) throw new ApiError(400, 'This coupon is not valid yet.');
  if (this.expiresAt && now > this.expiresAt) throw new ApiError(400, 'This coupon has expired.');
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit) {
    throw new ApiError(400, 'This coupon has reached its usage limit.');
  }
  if (subtotal < this.minOrderValue) {
    throw new ApiError(400, `Minimum order value for this coupon is ${this.minOrderValue} BDT.`);
  }
};

couponSchema.methods.calculateDiscount = function (subtotal) {
  let amount;
  if (this.discountType === 'percentage') {
    amount = (subtotal * this.discountValue) / 100;
    if (this.maxDiscountAmount) amount = Math.min(amount, this.maxDiscountAmount);
  } else {
    amount = this.discountValue;
  }
  return round2(Math.min(amount, subtotal));
};

export default mongoose.model('Coupon', couponSchema);