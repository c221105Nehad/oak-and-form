import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { pick, generateUniqueSlug } from '../utils/helpers.js';
import { deleteImage } from '../services/uploadService.js';

const FIELDS = ['name', 'description', 'image', 'sortOrder', 'isActive'];

export const withProductCounts = async (categories, { activeOnly = true } = {}) => {
  const counts = await Product.aggregate([
    { $match: activeOnly ? { isActive: true } : {} },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return categories.map((c) => ({ ...c, productCount: map.get(String(c._id)) || 0 }));
};

export const listCategories = async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
  sendSuccess(res, { data: { categories: await withProductCounts(categories) } });
};

export const getCategory = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, 'Category not found.');
  sendSuccess(res, { data: { category } });
};

export const createCategory = async (req, res) => {
  const data = pick(req.body, FIELDS);
  data.slug = await generateUniqueSlug(Category, data.name);
  const category = await Category.create(data);
  sendSuccess(res, { status: 201, message: 'Category created.', data: { category } });
};

export const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');
  const oldImageId = category.image?.publicId;
  category.set(pick(req.body, FIELDS));
  await category.save();
  if (req.body.image && oldImageId && oldImageId !== category.image?.publicId) await deleteImage(oldImageId);
  sendSuccess(res, { message: 'Category updated.', data: { category } });
};

export const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found.');
  const count = await Product.countDocuments({ category: category._id });
  if (count > 0) {
    throw new ApiError(409, `This category still has ${count} product(s). Move or delete them first.`);
  }
  await deleteImage(category.image?.publicId);
  await category.deleteOne();
  sendSuccess(res, { message: 'Category deleted.' });
};