import { env } from '../config/env.js';
import { Agency, Booking, Destination, Package, Payment, Review, Setting } from '../models/index.js';
import * as bookings from '../services/booking.service.js';
import { sendEmail } from '../services/email.service.js';
import * as gateway from '../services/gateway.service.js';
import { notify } from '../services/notification.service.js';
import { submitPayment } from '../services/payment.service.js';
import { removeDocument, saveDocument } from '../services/storage.service.js';
import { ApiError, created, ok } from '../utils/http.js';
import { sendInvoice } from './booking.controller.js';

export async function site(_req, res) {
  const [agency, settings] = await Promise.all([Agency.findOne().lean(), Setting.findOne({ key: 'site' }).lean()]);
  if (!agency || !settings) throw new ApiError(503, 'The website is not set up yet. Run the seed script first');
  settings.enabledPaymentMethods = settings.enabledPaymentMethods.filter((m) => m !== 'online' || gateway.gatewayEnabled);
  ok(res, { agency, settings });
}
export async function destinations(_req, res) {
  const [items, counts] = await Promise.all([
    Destination.find().sort('-popular createdAt').lean(),
    Package.aggregate([{ $match: { published: true } }, { $group: { _id: '$destination', count: { $sum: 1 }, from: { $min: '$price' } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));
  ok(res, items.map((d) => ({ ...d, packageCount: map.get(String(d._id))?.count ?? 0, fromPrice: map.get(String(d._id))?.from ?? null })));
}
export async function reviews(req, res) {
  const filter = { approved: true, ...(req.valid.query.package && { package: req.valid.query.package }) };
  ok(res, await Review.find(filter).sort('-createdAt').limit(12).select('name rating comment createdAt package').populate('package', 'title slug').lean());
}

// Internal notes, staff names and document file names stay out of this response.
async function customerView(booking) {
  const [payments, review] = await Promise.all([
    Payment.find({ booking: booking._id }).sort('-paidAt').select('kind amount method status transactionId paidAt').lean(),
    Review.exists({ booking: booking._id }),
  ]);
  const b = booking.toJSON();
  return {
    code: b.code, status: b.status, packageTitle: b.packageTitle, package: b.package, travelDate: b.travelDate, contact: b.contact,
    adults: b.adults, children: b.children, totalAmount: b.totalAmount, paidAmount: b.paidAmount, dueAmount: b.dueAmount,
    paymentMethod: b.paymentMethod, createdAt: b.createdAt, documents: b.documents.map(({ label, uploadedAt }) => ({ label, uploadedAt })), payments, reviewed: Boolean(review),
  };
}
const find = (req) => bookings.findForCustomer(req.valid.body);

export async function book(req, res) {
  const booking = await bookings.createBooking(req.valid.body, { accountId: req.account?._id });
  created(res, { code: booking.code, phone: booking.contact.phone });
}
export const lookup = async (req, res) => ok(res, await customerView(await find(req)));
export const invoice = async (req, res) => sendInvoice(res, await find(req));
export async function pay(req, res) {
  const booking = await find(req);
  const { amount, method, transactionId } = req.valid.body;
  await submitPayment(booking, { amount, method, transactionId });
  created(res, await customerView(booking));
}
export async function checkout(req, res) {
  ok(res, { url: await gateway.startCheckout(await find(req), req.valid.body.amount) });
}
export async function uploadDocument(req, res) {
  const booking = await find(req);
  if (['cancelled', 'completed'].includes(booking.status)) throw new ApiError(422, `This booking is ${booking.status}`);
  const file = await saveDocument(req.file);
  const entry = { label: req.valid.body.label, file, originalName: req.file.originalname.slice(0, 200), mime: req.file.mimetype };
  const saved = await Booking.findOneAndUpdate({ _id: booking._id, 'documents.9': { $exists: false } }, { $push: { documents: entry } }, { new: true }).populate('package', 'slug images requiredDocuments days nights');
  if (!saved) {
    await removeDocument(file);
    throw new ApiError(422, 'You can upload up to 10 documents for a booking');
  }
  created(res, await customerView(saved));
}
export async function review(req, res) {
  const booking = await find(req);
  if (booking.status !== 'completed') throw new ApiError(422, 'You can review a tour after it is completed');
  if (await Review.exists({ booking: booking._id })) throw new ApiError(409, 'You have already reviewed this tour');
  const { rating, comment } = req.valid.body;
  await Review.create({ booking: booking._id, package: booking.package._id, name: booking.contact.name, rating, comment });
  await notify('review', `New ${rating}-star review`, `${booking.contact.name} · ${booking.packageTitle}`, '/admin/reviews');
  created(res, true);
}
export async function contact(req, res) {
  const { name, phone, email, message } = req.valid.body;
  await notify('contact', `Message from ${name}`, `${phone}${email ? ` · ${email}` : ''}\n${message}`);
  const agency = await Agency.findOne();
  void sendEmail({ to: agency?.email, replyTo: email, subject: `Website message from ${name}`, heading: `Message from ${name}`, lines: [message, `Phone: ${phone}`, ...(email ? [`Email: ${email}`] : [])] });
  created(res, true);
}
export async function gatewayCallback(req, res) {
  const { result } = req.params;
  let booking = null;
  if (result === 'success' || result === 'ipn') booking = await gateway.confirmCheckout(req.body?.val_id);
  else if (req.body?.tran_id) await gateway.abandonCheckout(req.body.tran_id);
  if (result === 'ipn') return res.json({ data: Boolean(booking) });
  const query = new URLSearchParams({ payment: booking ? 'success' : 'failed', ...(booking && { code: booking.code }) });
  res.redirect(303, `${env.CLIENT_URL}/booking-status?${query}`);
}
