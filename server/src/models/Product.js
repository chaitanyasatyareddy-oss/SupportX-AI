import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: String, required: true }, // e.g. 'Smartphones', 'Audio', 'Laptops', 'Wearables', 'Accessories'
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number, default: 0 },
  stockQuantity: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 4.5 },
  numReviews: { type: Number, default: 0 },
  images: [{ type: String }],
  tags: [{ type: String }],
  specs: { type: Map, of: String, default: {} },
  isAvailable: { type: Boolean, default: true },
  sku: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const RawProduct = mongoose.model('Product', ProductSchema);
export const Product = getModelProxy('Product', RawProduct);
