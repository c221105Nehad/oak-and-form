import mongoose from 'mongoose';
import { FURNITURE_STYLES, ROOM_TYPES } from '../utils/constants.js';
import { round2 } from '../utils/helpers.js';

const { Schema } = mongoose;

const imageSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, default: '' }, alt: { type: String, default: '' } },
  { _id: false }
);

const colorSchema = new Schema(
  { name: { type: String, required: true, trim: true }, hex: { type: String, default: '' } },
  { _id: false }
);

const variantSchema = new Schema({
  sku: { type: String, required: true, trim: true, uppercase: true },
  color: { type: String, trim: true },
  size: { type: String, trim: true },
  material: { type: String, trim: true },
  finish: { type: String, trim: true },
  priceAdjustment: { type: Number, default: 0 },
  stock: { type: Number, default: 0, min: 0 },
  image: { type: String, default: '' },
});

const productSchema = new Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 150 },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    shortDescription: { type: String, trim: true, maxlength: 300, default: '' },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: String, trim: true, default: 'Oak & Form' },
    price: { type: Number, required: true, min: [0.01, 'Price must be greater than 0'] },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    finalPrice: { type: Number },
    images: { type: [imageSchema], default: [] },
    mainImage: { type: String, default: '' },
    materials: [{ type: String, trim: true }],
    colors: [colorSchema],
    finishes: [{ type: String, trim: true }],
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: { type: String, enum: ['cm', 'in'], default: 'cm' },
    },
    weight: { value: Number, unit: { type: String, enum: ['kg', 'lb'], default: 'kg' } },
    furnitureStyle: { type: String, enum: FURNITURE_STYLES, lowercase: true },
    roomTypes: [{ type: String, enum: ROOM_TYPES }],
    attributes: {
      seatingCapacity: Number,
      upholstery: String,
      tabletopMaterial: String,
      frameMaterial: String,
    },
    specifications: [new Schema({ label: String, value: String }, { _id: false })],
    assembly: { isRequired: { type: Boolean, default: false }, details: { type: String, default: '' } },
    deliveryInfo: { type: String, default: 'Delivered within 5-10 business days.' },
    variants: [variantSchema],
    stockQuantity: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    soldCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.index({ isActive: 1, category: 1, finalPrice: 1 });
productSchema.index({ isActive: 1, soldCount: -1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, isFeatured: -1 });

productSchema.virtual('totalStock').get(function () {
  if (this.variants?.length) return this.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  return this.stockQuantity || 0;
});
productSchema.virtual('inStock').get(function () {
  return this.totalStock > 0;
});
productSchema.virtual('isLowStock').get(function () {
  return this.totalStock > 0 && this.totalStock <= (this.lowStockThreshold ?? 5);
});

productSchema.pre('validate', function () {
  const skus = this.variants.map((v) => v.sku);
  if (new Set(skus).size !== skus.length) {
    this.invalidate('variants', 'Variant SKUs must be unique within a product');
  }
});

productSchema.pre('save', function () {
  if (this.isNew || this.isModified('price') || this.isModified('discountPercent') || this.finalPrice == null) {
    this.finalPrice = round2(this.price * (1 - (this.discountPercent || 0) / 100));
  }
  this.mainImage = this.images?.[0]?.url || '';
});

export default mongoose.model('Product', productSchema);