import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const NotificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'system' },
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', default: null },
  complaintNumber: { type: String, default: '' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const RawNotification = mongoose.model('Notification', NotificationSchema);
export const Notification = getModelProxy('Notification', RawNotification);
