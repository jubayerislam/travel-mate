import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';
import { Account } from '../models/index.js';
import { ApiError } from '../utils/http.js';

const COOKIE = 'tm_customer';
const AUDIENCE = 'customer';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' };

export function startCustomerSession(res, account) {
  const token = jwt.sign({ sub: account.id, v: account.tokenVersion }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256', audience: AUDIENCE });
  res.cookie(COOKIE, token, { ...cookieOptions, expires: new Date(jwt.decode(token).exp * 1000) });
}
export const endCustomerSession = (res) => res.clearCookie(COOKIE, cookieOptions);

// Sets req.account when a customer is signed in. Guests pass through.
export async function readCustomer(req, _res, next) {
  const token = (req.get('cookie') || '').split('; ').find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!token) return next();
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'], audience: AUDIENCE });
  } catch {
    return next();
  }
  const account = await Account.findById(payload.sub);
  if (account && account.tokenVersion === payload.v) req.account = account;
  next();
}
export function requireCustomer(req, _res, next) {
  if (!req.account) throw new ApiError(401, 'Please sign in to continue');
  next();
}
