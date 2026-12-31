import crypto from 'node:crypto';
import { Account, Agency, Booking, Customer, Package, Payment, Review, Setting, Staff, User } from '../models/index.js';
import { gatewayEnabled } from '../services/gateway.service.js';
import * as notifications from '../services/notification.service.js';
import { settlePayment } from '../services/payment.service.js';
import * as reportService from '../services/report.service.js';
import { saveImage } from '../services/storage.service.js';
import { ApiError, created, notFound, ok, paginate, searchRegex } from '../utils/http.js';

export const dashboard = async (_req, res) => ok(res, await reportService.dashboard());
export const reports = async (req, res) => ok(res, await reportService.reports(req.valid.query.months));
export const upload = async (req, res) => created(res, await Promise.all(req.files.map(saveImage)));

export async function customerProfile(req, res) {
  const { id } = req.valid.params;
  const [customer, bookings, payments] = await Promise.all([
    Customer.findById(id), Booking.find({ customer: id }).sort('-createdAt'), Payment.find({ customer: id }).sort('-paidAt').populate('booking', 'code packageTitle'),
  ]);
  if (!customer) throw notFound('Customer');
  ok(res, { customer, bookings, payments, hasAccount: Boolean(await Account.exists({ phone: customer.phone })) });
}
// There is no SMS reset, so a manager confirms the caller by phone and passes on a temporary password.
export async function resetCustomerPassword(req, res) {
  const customer = await Customer.findById(req.valid.params.id);
  if (!customer) throw notFound('Customer');
  const account = await Account.findOne({ phone: customer.phone });
  if (!account) throw new ApiError(404, 'This customer has no website account');
  const password = crypto.randomBytes(6).toString('hex');
  account.password = password;
  account.tokenVersion += 1;
  await account.save();
  ok(res, { password });
}

export async function listPayments(req, res) {
  const { q, status, method, ...page } = req.valid.query;
  const filter = { ...(status && { status }), ...(method && { method }) };
  if (q) {
    const rx = searchRegex(q);
    const ids = await Booking.find({ $or: [{ code: rx }, { 'contact.name': rx }, { 'contact.phone': rx }] }).distinct('_id');
    filter.$or = [{ transactionId: rx }, { booking: { $in: ids } }];
  }
  const { items, meta } = await paginate(Payment.find(filter).sort('-paidAt').populate('booking', 'code packageTitle contact'), Payment.countDocuments(filter), page);
  ok(res, items, meta);
}
export const settle = async (req, res) => ok(res, await settlePayment(req.valid.params.id, req.valid.body.status, req.user._id));

export async function listReviews(req, res) {
  const { q, ...page } = req.valid.query;
  const filter = q ? { $or: [{ name: searchRegex(q) }, { comment: searchRegex(q) }] } : {};
  const { items, meta } = await paginate(Review.find(filter).sort('-createdAt').populate('package', 'title slug'), Review.countDocuments(filter), page);
  ok(res, items, meta);
}
async function refreshRating(packageId) {
  const [r] = await Review.aggregate([{ $match: { package: packageId, approved: true } }, { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  await Package.updateOne({ _id: packageId }, { ratingAverage: r ? Math.round(r.avg * 10) / 10 : 0, ratingCount: r?.count ?? 0 });
}
export async function moderateReview(req, res) {
  const review = await Review.findByIdAndUpdate(req.valid.params.id, req.valid.body, { new: true });
  if (!review) throw notFound('Review');
  await refreshRating(review.package);
  ok(res, review);
}
export async function removeReview(req, res) {
  const review = await Review.findByIdAndDelete(req.valid.params.id);
  if (!review) throw notFound('Review');
  await refreshRating(review.package);
  ok(res, { id: review.id });
}

const staffView = (s) => ({ _id: s._id, name: s.user?.name, email: s.user?.email, role: s.user?.role, active: s.user?.active, lastLoginAt: s.user?.lastLoginAt, phone: s.phone, designation: s.designation, salary: s.salary, joinedAt: s.joinedAt });
export async function listStaff(req, res) {
  const { q, ...page } = req.valid.query;
  const filter = q ? { user: { $in: await User.find({ $or: [{ name: searchRegex(q) }, { email: searchRegex(q) }] }).distinct('_id') } } : {};
  const { items, meta } = await paginate(Staff.find(filter).sort('joinedAt').populate('user'), Staff.countDocuments(filter), page);
  ok(res, items.map(staffView), meta);
}
export async function createStaff(req, res) {
  const { phone, designation, salary, ...account } = req.valid.body;
  const user = await User.create(account);
  try {
    const staff = await Staff.create({ user: user._id, phone, designation, salary });
    created(res, staffView(await staff.populate('user')));
  } catch (err) {
    await user.deleteOne();
    throw err;
  }
}
export async function updateStaff(req, res) {
  const staff = await Staff.findById(req.valid.params.id);
  const user = staff && (await User.findById(staff.user));
  if (!user) throw notFound('Staff member');
  const { phone, designation, salary, password, ...account } = req.valid.body;
  if (user.equals(req.user) && (account.role !== user.role || !account.active)) throw new ApiError(422, 'You cannot change your own role or deactivate yourself');
  const signOut = Boolean(password) || account.role !== user.role || !account.active;
  user.set({ ...account, ...(password && { password }) });
  if (signOut) user.tokenVersion += 1;
  await user.save();
  staff.set({ phone, designation, salary });
  await staff.save();
  ok(res, staffView(await staff.populate('user')));
}
export async function removeStaff(req, res) {
  const staff = await Staff.findById(req.valid.params.id);
  if (!staff) throw notFound('Staff member');
  if (staff.user.equals(req.user._id)) throw new ApiError(422, 'You cannot delete your own account');
  await User.deleteOne({ _id: staff.user });
  await staff.deleteOne();
  ok(res, { id: staff.id });
}

export async function getNotifications(req, res) {
  const { items, meta } = await notifications.listNotifications(req.user._id, req.valid.query);
  ok(res, items, meta);
}
export async function readNotifications(req, res) {
  await notifications.markRead(req.user._id, req.valid?.params?.id);
  ok(res, true);
}

export async function getSettings(_req, res) {
  const [agency, settings] = await Promise.all([Agency.findOne(), Setting.findOne({ key: 'site' })]);
  ok(res, { agency, settings, gatewayEnabled });
}
export const saveAgency = async (req, res) => ok(res, await Agency.findOneAndReplace({}, req.valid.body, { upsert: true, new: true, runValidators: true }));
export const saveSettings = async (req, res) =>
  ok(res, await Setting.findOneAndReplace({ key: 'site' }, { key: 'site', ...req.valid.body }, { upsert: true, new: true, runValidators: true }));
