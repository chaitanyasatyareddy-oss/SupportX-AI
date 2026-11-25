import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const FAQSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['returns_refunds', 'shipping_delivery', 'payments', 'warranty', 'account_orders', 'product_info', 'general'], 
    default: 'general' 
  },
  keywords: [{ type: String }],
  officialPolicy: { type: String, default: '' },
  viewCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const RawFAQ = mongoose.model('FAQ', FAQSchema);
export const FAQ = getModelProxy('FAQ', RawFAQ);
