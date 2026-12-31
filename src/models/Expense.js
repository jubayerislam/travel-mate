import mongoose from 'mongoose';
import { EXPENSE_CATEGORIES } from '../utils/constants.js';

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    amount: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true, index: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', index: true },
    note: String,
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
export const Expense = mongoose.model('Expense', schema);
