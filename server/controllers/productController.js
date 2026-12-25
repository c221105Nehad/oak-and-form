import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Wishlist from '../models/Wishlist.js';
import Cart from '../models/Cart.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { str, csv, parseNumber, pick, escapeRegex, generateUniqueSlug } from '../utils/helpers.js';
import { deleteImage } from '../services/uploadService.js';

export const LIST_FIELDS =
  'name slug sku shortDescription price discountPercent finalPrice mainImage images colors category averageRating reviewCount isFeatured isActive stockQuantity lowStockThreshold variants.stock furnitureStyle createdAt';

const WRITABLE_FIELDS = [
  'name', 'description', 'shortDescription', 'sku', 'category', 'brand', 'price', 'discountPercent',
  'images', 'materials', 'colors', 'finishes', 'dimensions', 'weight', 'furnitureStyle', 'roomTypes',
  'attributes', 'specifications', 'assembly', 'deliveryInfo', 'variants', 'stockQuantity',
  'lowStockThreshold', 'isFeatured', 'isActive',
];

const SORTS = {
  featured: { isFeatured: -1, soldCount: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  'price-asc': { finalPrice: 1 },
  'price-desc': { finalPrice: -1 },
  'best-selling': { soldCount: -1 },
  rating: { averageRating: -1, reviewCount: -1 },
};

const exactInsensitive = (values) => values.map((v) => new RegExp(`^${escapeRegex(v)}$`, 'i'));

const IN_STOCK = {
  $or: [{ variants: { $size: 0 }, stockQuantity: { $gt: 0 } }, { 'variants.stock': { $gt: 0 } }],
};

export const buildFilter = async (q, { admin = false } = {}) => {
  const filter = {};
  const and = [];

  if (!admin) filter.isActive = true;
  else if (q.status === 'active') filter.isActive = true;
  else if (q.status === 'inactive') filter.isActive = false;

  const category = str(q.category);
  if (category) {
    if (mongoose.isValidObjectId(category)) filter.category = category;
    else {
      const found = await Category.findOne({ slug: category }).select('_id');
      filter.category = found ? found._id : { $in: [] };
    }
  }

  const search = str(q.search).slice(0, 100);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    and.push({
      $or: [{ name: rx }, { shortDescription: rx }, { sku: rx }, { brand: rx }, { materials: rx }, { 'colors.name': rx }, { furnitureStyle: rx }],
    });
  }

  const minPrice = parseNumber(q.minPrice);
  const maxPrice = parseNumber(q.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.finalPrice = {
      ...(minPrice !== undefined && { $gte: minPrice }),
      ...(maxPrice !== undefined && { $lte: maxPrice }),
    };
  }

  const materials = csv(q.material);
  if (materials.length) filter.materials = { $in: exactInsensitive(materials) };
  const colors = csv(q.color);
  if (colors.length) filter['colors.name'] = { $in: exactInsensitive(colors) };
  const styles = csv(q.style);
  if (styles.length) filter.furnitureStyle = { $in: styles.map((s) => s.toLowerCase()) };
  const rooms = csv(q.room);
  if (rooms.length) filter.roomTypes = { $in: rooms.map((s) => s.toLowerCase()) };

  const rating = parseNumber(q.rating);
  if (rating !== undefined) filter.averageRating = { $gte: rating };
  if (str(q.featured) === 'true') filter.isFeatured = true;

  const availability = str(q.availability);
  if (availability === 'in-stock') and.push(IN_STOCK);
  if (availability === 'out-of-stock') and.push({ $nor: [IN_STOCK] });

  if (and.length) filter.$and = and;
  return filter;
};

export const listProducts = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 12, maxLimit: 48 });
  const filter = await buildFilter(req.query);
  const sortKey = Object.hasOwn(SORTS, str(req.query.sort)) ? str(req.query.sort) : 'featured';

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(LIST_FIELDS)
      .populate('category', 'name slug')
      .sort({ ...SORTS[sortKey], _id: 1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  sendSuccess(res, { data: { products }, pagination: buildPagination(total, page, limit) });
};

export const getFilterOptions = async (req, res) => {
  const active = { isActive: true };
  const [materials, colors, styles, rooms, price] = await Promise.all([
    Product.distinct('materials', active),
    Product.distinct('colors.name', active),
    Product.distinct('furnitureStyle', active),
    Product.distinct('roomTypes', active),
    Product.aggregate([
      { $match: active },
      { $group: { _id: null, min: { $min: '$finalPrice' }, max: { $max: '$finalPrice' } } },
    ]),
  ]);
  sendSuccess(res, {
    data: {
      materials: materials.sort(),
      colors: colors.sort(),
      styles: styles.filter(Boolean).sort(),
      rooms: rooms.sort(),
      priceRange: { min: Math.floor(price[0]?.min ?? 0), max: Math.ceil(price[0]?.max ?? 0) },
    },
  });
};

export const getProductBySlug = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found.');
  sendSuccess(res, { data: { product } });
};

export const getRelatedProducts = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).select('category');
  if (!product) throw new ApiError(404, 'Product not found.');
  const products = await Product.find({ category: product.category, isActive: true, _id: { $ne: product._id } })
    .select(LIST_FIELDS)
    .sort({ isFeatured: -1, soldCount: -1 })
    .limit(4);
  sendSuccess(res, { data: { products } });
};

export const getRecentlyViewed = async (req, res) => {
  const ids = csv(req.query.ids).filter((id) => mongoose.isValidObjectId(id)).slice(0, 12);
  const found = await Product.find({ _id: { $in: ids }, isActive: true }).select(LIST_FIELDS);
  const byId = new Map(found.map((p) => [String(p._id), p]));
  sendSuccess(res, { data: { products: ids.map((id) => byId.get(id)).filter(Boolean) } });
};

/* ---------------- Admin ---------------- */

export const adminListProducts = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = await buildFilter(req.query, { admin: true });
  const [products, total] = await Promise.all([
    Product.find(filter).select(LIST_FIELDS).populate('category', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { products }, pagination: buildPagination(total, page, limit) });
};

export const adminGetProduct = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found.');
  sendSuccess(res, { data: { product } });
};

export const createProduct = async (req, res) => {
  const data = pick(req.body, WRITABLE_FIELDS);
  if (!(await Category.exists({ _id: data.category }))) throw new ApiError(400, 'Category does not exist.');
  data.slug = await generateUniqueSlug(Product, data.name);
  const product = await Product.create(data);
  sendSuccess(res, { status: 201, message: 'Product created.', data: { product } });
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');

  const data = pick(req.body, WRITABLE_FIELDS);
  if (data.category && String(data.category) !== String(product.category)) {
    if (!(await Category.exists({ _id: data.category }))) throw new ApiError(400, 'Category does not exist.');
  }

  const oldImageIds = product.images.map((i) => i.publicId).filter(Boolean);
  product.set(data); // slug stays stable so existing links keep working
  await product.save();

  if (data.images) {
    const keep = new Set(product.images.map((i) => i.publicId));
    await Promise.all(oldImageIds.filter((id) => !keep.has(id)).map(deleteImage));
  }
  sendSuccess(res, { message: 'Product updated.', data: { product } });
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');

  await Promise.all([
    Review.deleteMany({ product: product._id }),
    Wishlist.updateMany({}, { $pull: { products: product._id } }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    ...product.images.map((i) => deleteImage(i.publicId)),
  ]);
  await product.deleteOne();
  sendSuccess(res, { message: 'Product deleted. Existing orders keep their product snapshot.' });
};