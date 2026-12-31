import mongoose from 'mongoose';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../utils/constants.js';

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema(
  {
    booking: { type: ObjectId, ref: 'Booking', required: true, index: true },
    customer: { type: ObjectId, ref: 'Customer', required: true, index: true },
    package: { type: ObjectId, ref: 'Package', required: true, index: true },
    kind: { type: String, enum: ['payment', 'refund'], default: 'payment' },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'pending', index: true },
    transactionId: { type: String, trim: true },
    note: String,
    paidAt: { type: Date, default: Date.now, index: true },
    recordedBy: { type: ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
// One mobile-banking/bank transaction can only be claimed once.
schema.index(
  { method: 1, transactionId: 1 },
  { unique: true, partialFilterExpression: { transactionId: { $type: 'string' }, status: { $in: ['pending', 'verified'] } } },
);
export const Payment = mongoose.model('Payment', schema);
