import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const AuditLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  userRole: { type: String, default: 'anonymous' },
  action: { type: String, required: true },
  resourceType: { type: String, default: 'Complaint' },
  resourceId: { type: String, default: '' },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  ipAddress: { type: String, default: '127.0.0.1' },
  timestamp: { type: Date, default: Date.now }
});

const RawAuditLog = mongoose.model('AuditLog', AuditLogSchema);
export const AuditLog = getModelProxy('AuditLog', RawAuditLog);
