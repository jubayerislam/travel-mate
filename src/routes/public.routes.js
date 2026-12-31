import { Router } from 'express';
import { z } from 'zod';
import * as c from '../controllers/public.controller.js';
import * as packages from '../controllers/package.controller.js';
import { readCustomer } from '../middleware/customerAuth.js';
import { lookupLimiter, publicWriteLimiter } from '../middleware/rateLimit.js';
import { uploadDocument } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import * as v from '../validators/index.js';

const r = Router();
r.get('/site', c.site);
r.get('/destinations', c.destinations);
r.get('/packages', validate({ query: v.packageQuery }), packages.listPublic);
r.get('/packages/:slug', packages.getPublic);
r.get('/reviews', validate({ query: z.object({ package: v.id.optional() }) }), c.reviews);

r.post('/bookings', publicWriteLimiter, readCustomer, validate({ body: v.bookingBody }), c.book);
r.post('/bookings/lookup', lookupLimiter, validate({ body: v.lookupBody }), c.lookup);
r.post('/bookings/invoice', lookupLimiter, validate({ body: v.lookupBody }), c.invoice);
r.post('/bookings/payments', publicWriteLimiter, validate({ body: v.customerPayment }), c.pay);
r.post('/bookings/checkout', publicWriteLimiter, validate({ body: v.checkoutBody }), c.checkout);
r.post('/bookings/documents', publicWriteLimiter, uploadDocument, validate({ body: v.documentBody }), c.uploadDocument);
r.post('/bookings/review', publicWriteLimiter, validate({ body: v.reviewBody }), c.review);
r.post('/contact', publicWriteLimiter, validate({ body: v.contactBody }), c.contact);
r.post('/gateway/:result', c.gatewayCallback);
export default r;
