import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const make = (minutes, limit, message) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    message: { error: { message } },
  });

export const loginLimiter = make(15, 10, 'Too many sign-in attempts. Please try again in 15 minutes');
export const customerLoginLimiter = make(15, 10, 'Too many sign-in attempts. Please try again in 15 minutes');
export const publicWriteLimiter = make(15, 20, 'Too many requests. Please try again in a few minutes');
export const lookupLimiter = make(15, 40, 'Too many lookups. Please try again in a few minutes');
