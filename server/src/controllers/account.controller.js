import bcrypt from 'bcryptjs';
import { endCustomerSession, startCustomerSession } from '../middleware/customerAuth.js';
import { Account, Booking, Customer } from '../models/index.js';
import { findForCustomer } from '../services/booking.service.js';
import { ApiError, created, ok } from '../utils/http.js';

const view = (a) => ({ name: a.name, phone: a.phone, email: a.email });
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 12);

export async function register(req, res) {
  const { name, phone, email, password } = req.valid.body;
  const taken = 'This number already has an account. Sign in instead';
  if (await Account.exists({ phone })) throw new ApiError(409, taken, { phone: taken });
  const account = await Account.create({ name, phone, email, password });
  // Gives staff a customer record to find. An existing record is left exactly as it is.
  await Customer.updateOne({ phone }, { $setOnInsert: { name, phone, ...(email && { email }) } }, { upsert: true });
  startCustomerSession(res, account);
  created(res, view(account));
}
export async function login(req, res) {
  const { phone, password } = req.valid.body;
  const account = await Account.findOne({ phone }).select('+password');
  // Compare even when the number is unknown so timing does not reveal who has an account.
  const valid = await bcrypt.compare(password, account?.password ?? DUMMY_HASH);
  if (!account || !valid) throw new ApiError(401, 'Mobile number or password is incorrect');
  await Account.updateOne({ _id: account._id }, { lastLoginAt: new Date() });
  startCustomerSession(res, account);
  ok(res, view(account));
}
export const logout = (_req, res) => { endCustomerSession(res); ok(res, true); };
// Guests get null instead of an error, because most visitors are not signed in.
export const session = (req, res) => ok(res, req.account ? view(req.account) : null);

export async function bookings(req, res) {
  const items = await Booking.find({ account: req.account._id }).sort('-travelDate').limit(100).populate('package', 'slug images days nights');
  ok(res, items.map((b) => ({
    code: b.code, phone: b.contact.phone, status: b.status, packageTitle: b.packageTitle, package: b.package, travelDate: b.travelDate,
    adults: b.adults, children: b.children, totalAmount: b.totalAmount, paidAmount: b.paidAmount, dueAmount: b.dueAmount,
  })));
}
// The code plus the phone used to book is the same proof a guest needs to open a booking.
export async function addBooking(req, res) {
  const booking = await findForCustomer(req.valid.body);
  if (booking.account && !booking.account.equals(req.account._id)) throw new ApiError(409, 'This booking is already in another account');
  const saved = await Booking.updateOne({ _id: booking._id, account: { $in: [null, req.account._id] } }, { account: req.account._id });
  if (!saved.matchedCount) throw new ApiError(409, 'This booking is already in another account');
  ok(res, true);
}
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.valid.body;
  const account = await Account.findById(req.account._id).select('+password');
  if (!(await bcrypt.compare(currentPassword, account.password))) throw new ApiError(422, 'Current password is incorrect', { currentPassword: 'Current password is incorrect' });
  account.password = newPassword;
  account.tokenVersion += 1;
  await account.save();
  startCustomerSession(res, account);
  ok(res, true);
}
