import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
  image: { type: String, default: '' },
  sku: { type: String, default: '' }
});

const StatusTimelineSchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String, default: '' }
});

const OrderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true }, // e.g., 'ORD-89421'
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [OrderItemSchema],
  totalAmount: { type: Number, required: true },
  shippingAddress: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    country: { type: String, default: 'USA' }
  },
  paymentMethod: { 
    type: String, 
    enum: ['credit_card', 'paypal', 'apple_pay', 'cod', 'stripe'], 
    default: 'credit_card' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'refunded', 'failed'], 
    default: 'paid' 
  },
  orderStatus: { 
    type: String, 
    enum: ['processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'], 
    default: 'processing' 
  },
  trackingNumber: { type: String, default: '' },
  carrier: { type: String, default: 'FedEx' }, // FedEx, UPS, DHL, BlueDart
  estimatedDelivery: { type: Date },
  actualDelivery: { type: Date },
  statusTimeline: [StatusTimelineSchema],
  notes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const RawOrder = mongoose.model('Order', OrderSchema);
export const Order = getModelProxy('Order', RawOrder);
