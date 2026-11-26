import mongoose from 'mongoose';
import { MAX_QTY_PER_ITEM } from '../utils/constants.js';

const { Schema } = mongoose;

const cartItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: Schema.Types.ObjectId, default: null },
  quantity: { type: Number, required: true, min: 1, max: MAX_QTY_PER_ITEM, default: 1 },
});

const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
    couponCode: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);