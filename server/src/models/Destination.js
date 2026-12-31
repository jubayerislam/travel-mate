import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    country: { type: String, required: true, default: 'Bangladesh' },
    summary: { type: String, required: true },
    image: { type: String, required: true },
    popular: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);
export const Destination = mongoose.model('Destination', schema);
