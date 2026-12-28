import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // Never returned by a query unless it is asked for with .select('+password').
  password: { type: String, select: false },
  name: { type: String, required: true },
  role: { type: String, enum: ['manager', 'engineer'], required: true },
  skills: [String],
  seniority: { type: String, enum: ['junior', 'mid', 'senior'] },
  maxCapacity: Number,
  department: String,
  // Demo users sign in without a password and can only read data.
  isDemo: { type: Boolean, default: false },
});

export const User = mongoose.model('User', userSchema);
