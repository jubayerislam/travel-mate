import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/constants.js';

const departure = new mongoose.Schema({
  date: { type: Date, required: true },
  seatsTotal: { type: Number, required: true, min: 1 },
  seatsLeft: { type: Number, required: true, min: 0 },
  guide: { type: mongoose.Schema.Types.ObjectId, ref: 'TourGuide' },
});

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', required: true, index: true },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    days: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    childPrice: { type: Number, required: true, min: 0 },
    regularPrice: { type: Number, min: 0 },
    images: { type: [String], validate: [(v) => v.length > 0, 'At least one image is required'] },
    itinerary: [{ _id: false, title: { type: String, required: true }, details: { type: String, required: true } }],
    includes: [String],
    excludes: [String],
    requiredDocuments: [String],
    departures: [departure],
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ published: 1, featured: -1, createdAt: -1 });
schema.index({ 'departures.date': 1 });
export const Package = mongoose.model('Package', schema);
