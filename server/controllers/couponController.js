import Coupon from '../models/Coupon.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { pick, str, escapeRegex } from '../utils/helpers.js';
import { validateCoupon } from '../services/pricingService.js';

const FIELDS = [
  'code', 'description', 'discountType', 'discountValue', 'maxDiscountAmount', 'minOrderValue',
  'usageLimit', 'perUserLimit', 'startsAt', 'expiresAt', 'isActive',
];

export const previewCoupon = async (req, res) => {
  const { coupon, discount } = await validateCoupon({
    code: req.body.code,
    subtotal: req.body.subtotal,
    userId: req.user?._id || null,
  });
  sendSuccess(res, {
    data: { code: coupon.code, discountType: coupon.discountType, discountValue: coupon.discountValue, discount },
  });
};

export const listCoupons = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};
  const search = str(req.query.search).slice(0, 40);
  if (search) filter.code = new RegExp(escapeRegex(search), 'i');

  const [coupons, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { coupons }, pagination: buildPagination(total, page, limit) });
};

export const createCoupon = async (req, res) => {
  const coupon = await Coupon.create(pick(req.body, FIELDS));
  sendSuccess(res, { status: 201, message: 'Coupon created.', data: { coupon } });
};

export const updateCoupon = async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  coupon.set(pick(req.body, FIELDS));
  await coupon.save();
  sendSuccess(res, { message: 'Coupon updated.', data: { coupon } });
};

export const deleteCoupon = async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  sendSuccess(res, { message: 'Coupon deleted. Existing orders keep their coupon snapshot.' });
};