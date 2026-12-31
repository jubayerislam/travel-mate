import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, lowercase: true, trim: true },
    address: String,
    emergencyContact: String,
    notes: String,
  },
  { timestamps: true },
);
schema.index({ name: 1 });
export const Customer = mongoose.model('Customer', schema);
