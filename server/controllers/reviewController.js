import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { pick } from '../utils/helpers.js';

export const listProductReviews = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 30 });
  const productId = req.params.productId;

  const [reviews, total, grouped] = await Promise.all([
    Review.find({ product: productId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'name avatar'),
    Review.countDocuments({ product: productId }),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  grouped.forEach((g) => { distribution[g._id] = g.count; });
  sendSuccess(res, { data: { reviews, distribution }, pagination: buildPagination(total, page, limit) });
};

export const createReview = async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  if (!(await Product.exists({ _id: productId, isActive: true }))) throw new ApiError(404, 'Product not found.');

  const verifiedPurchase = Boolean(
    await Order.exists({ user: req.user._id, orderStatus: 'delivered', 'items.product': productId })
  );

  let review;
  try {
    review = await Review.create({ product: productId, user: req.user._id, rating, title, comment, verifiedPurchase });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'You have already reviewed this product.');
    throw err;
  }
  await Review.calculateAverage(productId);
  sendSuccess(res, { status: 201, message: 'Thanks for your review!', data: { review } });
};

export const updateReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found.');
  if (String(review.user) !== String(req.user._id)) throw new ApiError(403, 'You can only edit your own review.');
  review.set(pick(req.body, ['rating', 'title', 'comment']));
  await review.save();
  await Review.calculateAverage(review.product);
  sendSuccess(res, { message: 'Review updated.', data: { review } });
};

export const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found.');
  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw new ApiError(403, 'You cannot delete this review.');
  await review.deleteOne();
  await Review.calculateAverage(review.product);
  sendSuccess(res, { message: 'Review deleted.' });
};