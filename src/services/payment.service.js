import { Booking, Payment } from '../models/index.js';
import { ApiError, notFound } from '../utils/http.js';
import { taka } from '../utils/text.js';
import { notify } from './notification.service.js';

// Moves a booking's paid total in one atomic step, so two payments arriving
// together can never push it above the total or below zero.
async function applyToBooking(bookingId, amount, kind) {
  const guard =
    kind === 'refund'
      ? { $gte: ['$paidAmount', amount] }
      : { $lte: [{ $add: ['$paidAmount', amount] }, '$totalAmount'] };
  const booking = await Booking.findOneAndUpdate(
    { _id: bookingId, $expr: guard },
    { $inc: { paidAmount: kind === 'refund' ? -amount : amount } },
    { new: true },
  );
  if (booking) return booking;
  const current = await Booking.findById(bookingId);
  if (!current) throw notFound('Booking');
  throw new ApiError(
    422,
    kind === 'refund' ? `Only ${taka(current.paidAmount)} has been paid, so you cannot refund more` : `The remaining due is ${taka(current.dueAmount)}`,
  );
}

// Money received or returned by staff: counted immediately.
export async function recordPayment(bookingId, input, userId) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw notFound('Booking');
  if (booking.status === 'cancelled' && input.kind !== 'refund') throw new ApiError(422, 'This booking is cancelled, so it cannot take payments');
  const payment = await Payment.create({
    ...input, booking: booking._id, customer: booking.customer, package: booking.package, status: 'pending', recordedBy: userId,
  });
  return settlePayment(payment._id, 'verified', userId, { deleteOnFailure: true });
}

// Money a customer says they sent: waits for staff to check it.
export async function submitPayment(booking, input) {
  if (booking.status === 'cancelled' || booking.status === 'completed') throw new ApiError(422, `This booking is ${booking.status}`);
  if (input.amount > booking.dueAmount) throw new ApiError(422, `The remaining due is ${taka(booking.dueAmount)}`);
  const payment = await Payment.create({
    ...input, booking: booking._id, customer: booking.customer, package: booking.package, status: 'pending',
  });
  await notify('payment', `Payment to verify: ${taka(input.amount)}`, `${booking.contact.name} · ${booking.code} · ${input.method}`, `/admin/payments?status=pending`);
  return payment;
}

export async function settlePayment(paymentId, status, userId, { deleteOnFailure = false } = {}) {
  const payment = await Payment.findOneAndUpdate(
    { _id: paymentId, status: 'pending' },
    { status, ...(userId && { recordedBy: userId }) },
    { new: true },
  );
  if (!payment) throw new ApiError(409, 'This payment has already been processed');
  if (status !== 'verified') return payment;
  try {
    await applyToBooking(payment.booking, payment.amount, payment.kind);
  } catch (err) {
    if (deleteOnFailure) await Payment.deleteOne({ _id: payment._id });
    else await Payment.updateOne({ _id: payment._id }, { status: 'pending' });
    throw err;
  }
  return payment;
}
