import mongoose from 'mongoose';
import { BOOKING_STATUSES, PAYMENT_METHODS } from '../utils/constants.js';

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    customer: { type: ObjectId, ref: 'Customer', required: true, index: true },
    // Set only when the booking was made, or added with its code, by a signed-in customer.
    account: { type: ObjectId, ref: 'Account', index: true },
    package: { type: ObjectId, ref: 'Package', required: true, index: true },
    departureId: { type: ObjectId, required: true },
    // Copies taken at booking time, so later package edits never change an existing booking.
    packageTitle: { type: String, required: true },
    travelDate: { type: Date, required: true, index: true },
    contact: { _id: false, name: String, phone: String, email: String, address: String },
    adults: { type: Number, required: true, min: 1 },
    children: { type: Number, default: 0, min: 0 },
    unitPrice: { type: Number, required: true },
    childUnitPrice: { type: Number, required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending', index: true },
    statusHistory: [{ _id: false, status: String, note: String, at: { type: Date, default: Date.now }, by: { type: ObjectId, ref: 'User' } }],
    documents: [{ label: String, file: String, originalName: String, mime: String, uploadedAt: { type: Date, default: Date.now } }],
    specialRequest: String,
    internalNote: String,
    source: { type: String, enum: ['website', 'office'], default: 'website' },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);
schema.virtual('dueAmount').get(function due() { return this.totalAmount - this.paidAmount; });
schema.virtual('travelers').get(function travelers() { return this.adults + this.children; });
schema.index({ createdAt: -1 });
export const Booking = mongoose.model('Booking', schema);
