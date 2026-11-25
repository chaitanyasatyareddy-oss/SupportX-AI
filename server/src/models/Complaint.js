import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const ComplaintSchema = new mongoose.Schema({
  complaintNumber: { type: String, required: true, unique: true, index: true },
  citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  rawVoiceTranscript: { type: String, default: null },
  language: { type: String, enum: ['en', 'te', 'hi', 'other'], default: 'en' },
  category: { type: String, required: true, default: 'Other' },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: {
    type: String,
    enum: [
      'Submitted',
      'Under AI Analysis',
      'Duplicate Review',
      'Pending Assignment',
      'Assigned',
      'Officer Accepted',
      'Work In Progress',
      'Resolution Submitted',
      'Awaiting Citizen Verification',
      'Resolved',
      'Reopened',
      'Escalated'
    ],
    default: 'Submitted',
    index: true
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Emergency'], default: 'Medium' },
  location: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, default: '' },
    city: { type: String, default: 'Hyderabad' },
    ward: { type: String, default: 'Ward 12' },
    landmark: { type: String, default: '' }
  },
  media: [{
    url: { type: String, required: true },
    type: { type: String, enum: ['image', 'video'], default: 'image' },
    name: { type: String, default: '' },
    uploadedAt: { type: Date, default: Date.now }
  }],
  agentAnalysis: { type: mongoose.Schema.Types.Mixed, default: {} },
  resolutionReport: {
    officerNotes: { type: String, default: '' },
    completionDate: { type: Date, default: null },
    materialsUsed: [{ item: String, quantity: String, cost: Number }],
    laborHours: { type: Number, default: 0 },
    costIncurred: { type: Number, default: 0 },
    media: [{ url: String, type: String, name: String }]
  },
  resolutionVerification: { type: mongoose.Schema.Types.Mixed, default: {} },
  citizenFeedback: {
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
    rating: { type: Number, default: null },
    comments: { type: String, default: '' },
    verifiedAt: { type: Date, default: null }
  },
  executionPlan: [{
    step: Number,
    title: String,
    agent: String,
    tool: String,
    status: String,
    observation: String,
    timestamp: { type: Date, default: Date.now }
  }],
  history: [{
    status: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, default: 'system' },
    comment: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  }],
  isDuplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', default: null },
  duplicateLinkedComplaints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' }],
  slaDeadline: { type: Date, default: null },
  isEscalated: { type: Boolean, default: false },
  escalationReason: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const RawComplaint = mongoose.model('Complaint', ComplaintSchema);
export const Complaint = getModelProxy('Complaint', RawComplaint);
