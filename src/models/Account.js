import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// A customer's website login. Kept apart from User (staff) and from Customer (the agency's own records).
// The phone number is not verified by SMS, so it never grants access to bookings by itself.
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    // Raised to sign the customer out everywhere.
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
schema.pre('save', async function hash() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
export const Account = mongoose.model('Account', schema);
