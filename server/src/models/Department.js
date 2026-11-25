import mongoose from 'mongoose';
import { getModelProxy } from './modelProxy.js';

const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  contactPhone: { type: String, default: '' },
  SLAHours: { type: Number, default: 48 },
  icon: { type: String, default: 'Building2' },
  categories: [{ type: String }],
  headOfficerName: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const RawDepartment = mongoose.model('Department', DepartmentSchema);
export const Department = getModelProxy('Department', RawDepartment);
