import { Router } from 'express';
import * as c from '../controllers/account.controller.js';
import { readCustomer, requireCustomer } from '../middleware/customerAuth.js';
import { customerLoginLimiter, lookupLimiter, publicWriteLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import * as v from '../validators/index.js';

const r = Router();
r.post('/register', publicWriteLimiter, validate({ body: v.accountRegister }), c.register);
r.post('/login', customerLoginLimiter, validate({ body: v.accountLogin }), c.login);
r.post('/logout', c.logout);
r.use(readCustomer);
r.get('/session', c.session);
r.use(requireCustomer);
r.get('/bookings', c.bookings);
r.post('/bookings', lookupLimiter, validate({ body: v.lookupBody }), c.addBooking);
r.put('/password', customerLoginLimiter, validate({ body: v.changePassword }), c.changePassword);
export default r;
