import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    phone: { type: String, required: true },
    designation: { type: String, required: true },
    salary: { type: Number, min: 0, default: 0 },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);
export const Staff = mongoose.model('Staff', schema);
