import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const SupportSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'default' },
  confidenceThreshold: { type: Number, default: 75 }, // below this, auto escalate or flag
  autoEscalateAngry: { type: Boolean, default: true },
  enableAIReplies: { type: Boolean, default: true },
  businessHours: {
    start: { type: String, default: '08:00' },
    end: { type: String, default: '22:00' },
    timezone: { type: String, default: 'UTC+5:30' }
  },
  defaultCarrier: { type: String, default: 'FedEx' },
  systemPrompt: { 
    type: String, 
    default: 'You are SupportX AI, an elite e-commerce support and sales assistant. Always provide accurate, grounded information.' 
  },
  supportEmail: { type: String, default: 'support@supportx.ai' },
  supportPhone: { type: String, default: '+1 (800) 555-SPTX' },
  updatedAt: { type: Date, default: Date.now }
});

const RawSupportSetting = mongoose.model('SupportSetting', SupportSettingSchema);
export const SupportSetting = getModelProxy('SupportSetting', RawSupportSetting);
