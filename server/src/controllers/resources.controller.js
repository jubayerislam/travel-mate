import { Customer, Destination, Expense, Package, TourGuide, Booking } from '../models/index.js';
import { ApiError } from '../utils/http.js';
import { uniqueSlug } from '../utils/text.js';
import { crud } from './crud.js';

export const destinations = crud(Destination, {
  search: ['name', 'country'],
  sort: 'name',
  beforeCreate: async (body) => ({ ...body, slug: await uniqueSlug(Destination, body.name) }),
  beforeDelete: async (doc) => {
    if (await Package.exists({ destination: doc._id })) throw new ApiError(409, 'Tour packages use this destination. Move or delete them first');
  },
});
export const guides = crud(TourGuide, {
  search: ['name', 'phone', 'expertise'],
  sort: 'name',
  beforeDelete: async (doc) => {
    if (await Package.exists({ 'departures.guide': doc._id })) throw new ApiError(409, 'This guide is assigned to a tour date. Remove the assignment or mark the guide inactive');
  },
});
export const expenses = crud(Expense, {
  search: ['title', 'category'],
  sort: '-date',
  populate: { path: 'package', select: 'title' },
  beforeCreate: (body, req) => ({ ...body, recordedBy: req.user._id }),
});
export const customers = crud(Customer, {
  search: ['name', 'phone', 'email'],
  beforeDelete: async (doc) => {
    if (await Booking.exists({ customer: doc._id })) throw new ApiError(409, 'This customer has bookings, so the record must be kept');
  },
});
