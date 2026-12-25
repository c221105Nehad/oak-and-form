import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ContactMessage from '../models/ContactMessage.js';
import Subscriber from '../models/Subscriber.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { parsePagination, buildPagination } from '../utils/pagination.js';
import { str, escapeRegex } from '../utils/helpers.js';
import { totalStockStage } from '../services/inventoryService.js';
import { withProductCounts } from './categoryController.js';

/* ---------------- Dashboard ---------------- */

export const getDashboard = async (req, res) => {
  const days = [7, 30, 90, 365].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [
    revenue, totalOrders, totalCustomers, totalProducts, pendingOrders, deliveredOrders,
    lowStock, recentOrders, bestSelling, salesOverview, statusSummary,
  ] = await Promise.all([
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.countDocuments({ orderStatus: 'pending' }),
    Order.countDocuments({ orderStatus: 'delivered' }),
    Product.aggregate([
      totalStockStage,
      { $match: { $expr: { $lte: ['$totalStock', '$lowStockThreshold'] } } },
      { $count: 'count' },
    ]),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('orderNumber user pricing orderStatus paymentStatus paymentMethod createdAt')
      .populate('user', 'name email'),
    Product.find({ soldCount: { $gt: 0 } }).sort({ soldCount: -1 }).limit(5).select('name slug mainImage soldCount finalPrice'),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Dhaka' } },
          sales: { $sum: '$pricing.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
  ]);

  sendSuccess(res, {
    data: {
      stats: {
        totalRevenue: revenue[0]?.total || 0,
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        deliveredOrders,
        lowStockProducts: lowStock[0]?.count || 0,
      },
      recentOrders,
      bestSelling,
      salesOverview: salesOverview.map((d) => ({ date: d._id, sales: d.sales, orders: d.orders })),
      orderStatusSummary: statusSummary.map((s) => ({ status: s._id, count: s.count })),
      rangeDays: days,
    },
  });
};

/* ---------------- Categories (admin view includes inactive) ---------------- */

export const adminListCategories = async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  sendSuccess(res, { data: { categories: await withProductCounts(categories, { activeOnly: false }) } });
};

/* ---------------- Customers ---------------- */

const assertNotLastAdmin = async (target) => {
  if (target.role === 'admin' && target.isActive) {
    const activeAdmins = await User.countDocuments({ role: 'admin', isActive: true });
    if (activeAdmins <= 1) throw new ApiError(400, 'You cannot remove or disable the last active administrator.');
  }
};

export const listCustomers = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = { role: ['customer', 'admin'].includes(req.query.role) ? req.query.role : 'customer' };
  if (req.query.status === 'active') filter.isActive = true;
  if (req.query.status === 'disabled') filter.isActive = false;

  const search = str(req.query.search).slice(0, 100);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const stats = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) }, orderStatus: { $ne: 'cancelled' } } },
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$pricing.total' } } },
  ]);
  const byUser = new Map(stats.map((s) => [String(s._id), s]));

  const customers = users.map((u) => ({
    ...u.toJSON(),
    orderCount: byUser.get(String(u._id))?.orderCount || 0,
    totalSpent: byUser.get(String(u._id))?.totalSpent || 0,
  }));
  sendSuccess(res, { data: { customers }, pagination: buildPagination(total, page, limit) });
};

export const getCustomer = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  const orders = await Order.find({ user: user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .select('orderNumber pricing orderStatus paymentStatus paymentMethod createdAt');
  sendSuccess(res, { data: { customer: user, orders } });
};

export const updateCustomerStatus = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found.');
  const { isActive } = req.body;

  if (!isActive) {
    if (String(target._id) === String(req.user._id)) throw new ApiError(400, 'You cannot disable your own account.');
    await assertNotLastAdmin(target);
  }
  target.isActive = isActive;
  await target.save();
  sendSuccess(res, { message: isActive ? 'Account reactivated.' : 'Account disabled.', data: { customer: target } });
};

export const updateUserRole = async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new ApiError(404, 'User not found.');
  if (String(target._id) === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role.');
  if (req.body.role === 'customer') await assertNotLastAdmin(target);

  target.role = req.body.role;
  await target.save();
  sendSuccess(res, { message: `Role changed to ${target.role}.`, data: { customer: target } });
};

/* ---------------- Inventory ---------------- */

export const listInventory = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const base = {};
  const search = str(req.query.search).slice(0, 100);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    base.$or = [{ name: rx }, { sku: rx }];
  }

  const stockMatch =
    req.query.filter === 'out'
      ? { totalStock: 0 }
      : req.query.filter === 'low'
        ? { $expr: { $and: [{ $gt: ['$totalStock', 0] }, { $lte: ['$totalStock', '$lowStockThreshold'] }] } }
        : {};

  const [result] = await Product.aggregate([
    { $match: base },
    totalStockStage,
    { $match: stockMatch },
    { $sort: { totalStock: 1, name: 1 } },
    {
      $facet: {
        data: [
          { $skip: skip },
          { $limit: limit },
          { $project: { name: 1, slug: 1, sku: 1, mainImage: 1, isActive: 1, totalStock: 1, stockQuantity: 1, lowStockThreshold: 1, variants: { _id: 1, sku: 1, color: 1, size: 1, material: 1, finish: 1, stock: 1 } } },
        ],
        total: [{ $count: 'count' }],
      },
    },
  ]);

  const total = result.total[0]?.count || 0;
  sendSuccess(res, { data: { products: result.data }, pagination: buildPagination(total, page, limit) });
};

export const adjustStock = async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found.');

  const { variantId, quantity, adjustment } = req.body;
  const hasVariants = product.variants.length > 0;
  if (hasVariants && !product.variants.id(variantId)) throw new ApiError(400, 'Select a valid variant.');

  const path = hasVariants ? 'variants.$.stock' : 'stockQuantity';
  const filter = { _id: product._id };
  if (hasVariants) {
    filter.variants = { $elemMatch: { _id: variantId, ...(adjustment < 0 && { stock: { $gte: -adjustment } }) } };
  } else if (adjustment < 0) {
    filter.stockQuantity = { $gte: -adjustment };
  }

  const update = quantity !== undefined ? { $set: { [path]: quantity } } : { $inc: { [path]: adjustment } };
  const result = await Product.updateOne(filter, update);
  if (result.matchedCount !== 1) throw new ApiError(409, 'Stock cannot go below zero.');

  const fresh = await Product.findById(product._id).select('name sku stockQuantity variants lowStockThreshold');
  sendSuccess(res, { message: 'Stock updated.', data: { product: fresh } });
};

/* ---------------- Messages & subscribers ---------------- */

export const listMessages = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const filter = req.query.unread === 'true' ? { isRead: false } : {};
  const [messages, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactMessage.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { messages }, pagination: buildPagination(total, page, limit) });
};

export const markMessageRead = async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!message) throw new ApiError(404, 'Message not found.');
  sendSuccess(res, { data: { message } });
};

export const listSubscribers = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 200 });
  const [subscribers, total] = await Promise.all([
    Subscriber.find({ isActive: true }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Subscriber.countDocuments({ isActive: true }),
  ]);
  sendSuccess(res, { data: { subscribers }, pagination: buildPagination(total, page, limit) });
};