import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const ChatMessageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  sender: { 
    type: String, 
    enum: ['customer', 'agent', 'ai_assistant', 'system'], 
    required: true 
  },
  senderName: { type: String, default: '' },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  agentPath: [{ type: String }], // e.g. ['Customer Understanding Agent', 'Order Management Agent', 'Response Review Agent']
  toolsCalled: [{ type: mongoose.Schema.Types.Mixed }], // array of tool execution records
  artifacts: { type: mongoose.Schema.Types.Mixed, default: null }, // e.g., product cards, order status badge, ticket reference
  confidence: { type: Number, default: 0.95 },
  intent: { type: String, default: '' },
  sentiment: { type: String, default: 'neutral' },
  urgency: { type: String, default: 'medium' }
});

const ConversationSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Support Consultation' },
  messages: [ChatMessageSchema],
  status: { 
    type: String, 
    enum: ['active', 'escalated', 'closed'], 
    default: 'active' 
  },
  metadata: {
    intent: { type: String, default: '' },
    sentiment: { type: String, default: 'neutral' },
    urgency: { type: String, default: 'medium' },
    ticketId: { type: String, default: '' },
    orderNumber: { type: String, default: '' }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const RawConversation = mongoose.model('Conversation', ConversationSchema);
export const Conversation = getModelProxy('Conversation', RawConversation);
