import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { LIST_FIELDS } from './productController.js';
import { addItem, getCartSummary } from '../services/cartService.js';

const loadWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    match: { isActive: true },
    select: LIST_FIELDS,
  });
  return wishlist ? wishlist.products : [];
};

const respond = async (req, res, message, status = 200) => {
  const products = await loadWishlist(req.user._id);
  sendSuccess(res, { status, message, data: { products, productIds: products.map((p) => p._id) } });
};

export const getWishlist = (req, res) => respond(req, res);

export const addToWishlist = async (req, res) => {
  if (!(await Product.exists({ _id: req.params.productId, isActive: true }))) {
    throw new ApiError(404, 'Product not found.');
  }
  await Wishlist.updateOne(
    { user: req.user._id },
    { $addToSet: { products: req.params.productId } },
    { upsert: true }
  );
  await respond(req, res, 'Added to wishlist.', 201);
};

export const removeFromWishlist = async (req, res) => {
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  await respond(req, res, 'Removed from wishlist.');
};

export const moveToCart = async (req, res) => {
  const { variantId = null, quantity = 1 } = req.body;
  await addItem(req.user._id, { productId: req.params.productId, variantId, quantity });
  await Wishlist.updateOne({ user: req.user._id }, { $pull: { products: req.params.productId } });
  sendSuccess(res, {
    message: 'Moved to cart.',
    data: { cart: await getCartSummary(req.user._id), products: await loadWishlist(req.user._id) },
  });
};