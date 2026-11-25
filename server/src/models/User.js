import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { getModelProxy } from './modelProxy.js';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, default: '' },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['customer', 'agent', 'admin', 'citizen', 'officer'], 
    default: 'customer' 
  },
  avatar: { type: String, default: '' },
  department: { type: String, default: 'General Support' }, // for agents (e.g. Returns, Tech, Sales)
  assignedTicketsCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const RawUser = mongoose.model('User', UserSchema);
export const User = getModelProxy('User', RawUser);
