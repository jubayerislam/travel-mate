import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tagline: String,
    phone: { type: String, required: true },
    whatsapp: String,
    email: { type: String, required: true, lowercase: true },
    address: String,
    licenseNo: String,
    bankDetails: String,
    bkashNumber: String,
    nagadNumber: String,
  },
  { timestamps: true },
);
export const Agency = mongoose.model('Agency', schema);
