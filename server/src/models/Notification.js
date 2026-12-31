import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    type: { type: String, enum: ['booking', 'payment', 'review', 'contact'], required: true },
    title: { type: String, required: true },
    body: String,
    link: String,
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);
schema.index({ createdAt: -1 });
export const Notification = mongoose.model('Notification', schema);
