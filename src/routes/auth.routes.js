import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import * as v from '../validators/index.js';

const r = Router();
r.post('/login', loginLimiter, validate({ body: v.login }), c.login);
r.post('/logout', c.logout);
r.get('/me', requireAuth, c.me);
r.put('/password', requireAuth, loginLimiter, validate({ body: v.changePassword }), c.changePassword);
export default r;
