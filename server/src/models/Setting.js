import mongoose from 'mongoose';
import { PAYMENT_METHODS } from '../utils/constants.js';

const schema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    heroTitle: { type: String, required: true },
    heroSubtitle: String,
    aboutText: String,
    faqs: [{ _id: false, question: { type: String, required: true }, answer: { type: String, required: true } }],
    advancePercent: { type: Number, default: 30, min: 0, max: 100 },
    enabledPaymentMethods: { type: [{ type: String, enum: PAYMENT_METHODS }], default: ['cash', 'bank', 'bkash', 'nagad'] },
    cancellationPolicy: String,
    facebookUrl: String,
  },
  { timestamps: true },
);
export const Setting = mongoose.model('Setting', schema);
