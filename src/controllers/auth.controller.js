import bcrypt from 'bcryptjs';
import { endSession, startSession } from '../middleware/auth.js';
import { User } from '../models/index.js';
import { ApiError, ok } from '../utils/http.js';

const view = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

export async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ email }).select('+password');
  // Compare even when the email is unknown so timing does not reveal which emails exist.
  const valid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !valid || !user.active) throw new ApiError(401, 'Email or password is incorrect');
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
  startSession(res, user);
  ok(res, view(user));
}
export const logout = (_req, res) => { endSession(res); ok(res, true); };
export const me = (req, res) => ok(res, view(req.user));

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.checkPassword(req.valid.body.currentPassword))) throw new ApiError(422, 'Current password is incorrect', { currentPassword: 'Current password is incorrect' });
  user.password = req.valid.body.newPassword;
  user.tokenVersion += 1;
  await user.save();
  startSession(res, user);
  ok(res, true);
}
