import { Booking, Payment } from '../models/index.js';
import * as bookings from '../services/booking.service.js';
import { writeInvoice } from '../services/invoice.service.js';
import * as payments from '../services/payment.service.js';
import { documentPath } from '../services/storage.service.js';
import { created, notFound, ok, paginate, searchRegex } from '../utils/http.js';

export async function list(req, res) {
  const { q, status, package: pkg, due, ...page } = req.valid.query;
  const filter = { ...(status && { status }), ...(pkg && { package: pkg }) };
  if (due) Object.assign(filter, { status: status ?? { $ne: 'cancelled' }, $expr: { $lt: ['$paidAmount', '$totalAmount'] } });
  if (q) filter.$or = ['code', 'packageTitle', 'contact.name', 'contact.phone'].map((f) => ({ [f]: searchRegex(q) }));
  const { items, meta } = await paginate(Booking.find(filter).sort('-createdAt'), Booking.countDocuments(filter), page);
  ok(res, items, meta);
}
export async function get(req, res) {
  const { id } = req.valid.params;
  const [booking, history] = await Promise.all([
    Booking.findById(id).populate('package', 'title slug images requiredDocuments').populate('statusHistory.by', 'name'),
    Payment.find({ booking: id }).sort('-paidAt').populate('recordedBy', 'name'),
  ]);
  if (!booking) throw notFound('Booking');
  ok(res, { ...booking.toJSON(), payments: history });
}
export const create = async (req, res) => created(res, await bookings.createBooking(req.valid.body, { source: 'office', userId: req.user._id }));
export async function update(req, res) {
  const booking = await Booking.findByIdAndUpdate(req.valid.params.id, req.valid.body, { new: true, runValidators: true });
  if (!booking) throw notFound('Booking');
  ok(res, booking);
}
export const changeStatus = async (req, res) =>
  ok(res, await bookings.changeStatus(req.valid.params.id, req.valid.body.status, { note: req.valid.body.note, userId: req.user._id }));
export const addPayment = async (req, res) => created(res, await payments.recordPayment(req.valid.params.id, req.valid.body, req.user._id));

export async function sendInvoice(res, booking) {
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="invoice-${booking.code}.pdf"`, 'Cache-Control': 'private, no-store' });
  await writeInvoice(booking, res);
}
export async function invoice(req, res) {
  const booking = await Booking.findById(req.valid.params.id);
  if (!booking) throw notFound('Booking');
  await sendInvoice(res, booking);
}
export async function document(req, res) {
  const booking = await Booking.findById(req.valid.params.id);
  const file = booking?.documents.id(String(req.params.documentId));
  if (!file) throw notFound('Document');
  res.set({ 'Content-Type': file.mime, 'Content-Disposition': 'inline', 'Cache-Control': 'private, no-store' });
  res.sendFile(documentPath(file.file), { dotfiles: 'allow' });
}
