import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env.js';
import { User } from '../models/index.js';
import { ApiError } from '../utils/http.js';

const COOKIE = 'tm_session';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: isProd, path: '/' };

export function startSession(res, user) {
  const token = jwt.sign({ sub: user.id, v: user.tokenVersion }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN, algorithm: 'HS256' });
  res.cookie(COOKIE, token, { ...cookieOptions, expires: new Date(jwt.decode(token).exp * 1000) });
}
export const endSession = (res) => res.clearCookie(COOKIE, cookieOptions);

function readToken(req) {
  const header = req.get('authorization');
  if (header?.startsWith('Bearer ')) return header.slice(7);
  const pair = (req.get('cookie') || '').split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  return pair?.slice(COOKIE.length + 1);
}

export async function requireAuth(req, _res, next) {
  let payload;
  try {
    payload = jwt.verify(readToken(req) ?? '', env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Please sign in to continue');
  }
  const user = await User.findById(payload.sub);
  if (!user?.active || user.tokenVersion !== payload.v) throw new ApiError(401, 'Your session has ended. Please sign in again');
  req.user = user;
  next();
}

// Owners can do everything; other roles must be listed.
export const allow = (...roles) => (req, _res, next) => {
  if (req.user.role !== 'owner' && !roles.includes(req.user.role)) throw new ApiError(403, 'You do not have permission to do this');
  next();
};
