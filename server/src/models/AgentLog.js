import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const AgentLogSchema = new mongoose.Schema({
  conversationId: { type: String, default: '' },
  ticketId: { type: String, default: '' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  agentName: { type: String, required: true },
  goal: { type: String, required: true },
  toolName: { type: String, default: '' },
  inputs: { type: mongoose.Schema.Types.Mixed },
  outputs: { type: mongoose.Schema.Types.Mixed },
  confidence: { type: Number, default: 1.0 },
  reviewResult: {
    approved: { type: Boolean, default: true },
    reason: { type: String, default: '' },
    groundedInDb: { type: Boolean, default: true }
  },
  durationMs: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now }
});

const RawAgentLog = mongoose.model('AgentLog', AgentLogSchema);
export const AgentLog = getModelProxy('AgentLog', RawAgentLog);
