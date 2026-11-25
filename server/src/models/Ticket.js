import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const TicketMessageSchema = new mongoose.Schema({
  sender: { 
    type: String, 
    enum: ['customer', 'agent', 'ai_assistant', 'system'], 
    required: true 
  },
  senderName: { type: String, default: '' },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  isInternalNote: { type: Boolean, default: false }
});

const TicketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true }, // e.g. 'TKT-20491'
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  subject: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['order_issue', 'return_refund', 'shipping_delay', 'damaged_item', 'payment_failure', 'product_inquiry', 'technical', 'other'], 
    default: 'other' 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['open', 'in_progress', 'escalated', 'resolved', 'closed'], 
    default: 'open' 
  },
  orderNumber: { type: String, default: '' },
  description: { type: String, required: true },
  aiSummary: { type: String, default: '' },
  escalationReason: { type: String, default: '' },
  conversationId: { type: String, default: '' },
  messages: [TicketMessageSchema],
  resolutionNotes: { type: String, default: '' },
  customerSatisfaction: { type: Number, min: 1, max: 5, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const RawTicket = mongoose.model('Ticket', TicketSchema);
export const Ticket = getModelProxy('Ticket', RawTicket);
