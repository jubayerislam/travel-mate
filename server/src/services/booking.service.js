import { Booking, Customer, Package, Setting } from '../models/index.js';
import { ApiError, notFound } from '../utils/http.js';
import { bookingCode, formatDate } from '../utils/text.js';
import { sendBookingEmail } from './email.service.js';
import { notify } from './notification.service.js';

const TRANSITIONS = { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], cancelled: [], completed: [] };

const changeSeats = (packageId, departureId, change) =>
  Package.findOneAndUpdate(
    { _id: packageId, departures: { $elemMatch: { _id: departureId, seatsLeft: { $gte: Math.max(0, -change) } } } },
    { $inc: { 'departures.$.seatsLeft': change } },
    { new: true },
  );

export async function createBooking(input, { source = 'website', userId, accountId } = {}) {
  const pkg = await Package.findOne({ _id: input.packageId, ...(source === 'website' && { published: true }) });
  if (!pkg) throw notFound('Tour package');
  const departure = pkg.departures.id(input.departureId);
  if (!departure || departure.date <= new Date()) throw new ApiError(422, 'This travel date is no longer available');

  if (source === 'website') {
    const settings = await Setting.findOne({ key: 'site' });
    if (settings && !settings.enabledPaymentMethods.includes(input.paymentMethod)) throw new ApiError(422, 'This payment method is not available');
  }

  const travelers = input.adults + input.children;
  if (!(await changeSeats(pkg._id, departure._id, -travelers))) {
    throw new ApiError(409, 'Not enough seats are left on this date. Please choose fewer travelers or another date');
  }

  try {
    const { name, phone, email, address } = input;
    // An unauthenticated visitor must not overwrite an existing customer's profile,
    // so details are only filled in when the record is first created.
    const customer = await Customer.findOneAndUpdate(
      { phone },
      { $setOnInsert: { name, phone, ...(email && { email }), ...(address && { address }) } },
      { upsert: true, new: true },
    );
    const booking = await Booking.create({
      code: bookingCode(),
      customer: customer._id,
      account: accountId,
      package: pkg._id,
      departureId: departure._id,
      packageTitle: pkg.title,
      travelDate: departure.date,
      contact: { name, phone, email, address },
      adults: input.adults,
      children: input.children,
      unitPrice: pkg.price,
      childUnitPrice: pkg.childPrice,
      totalAmount: input.adults * pkg.price + input.children * pkg.childPrice,
      paymentMethod: input.paymentMethod,
      specialRequest: input.specialRequest,
      source,
      statusHistory: [{ status: 'pending', by: userId }],
    });
    await notify('booking', `New booking: ${pkg.title}`, `${name} · ${travelers} travelers · ${formatDate(departure.date)}`, `/admin/bookings/${booking.id}`);
    void sendBookingEmail(booking);
    return booking;
  } catch (err) {
    await changeSeats(pkg._id, departure._id, travelers);
    throw err;
  }
}

export async function changeStatus(id, status, { note, userId }) {
  const booking = await Booking.findById(id);
  if (!booking) throw notFound('Booking');
  if (!TRANSITIONS[booking.status].includes(status)) throw new ApiError(422, `A ${booking.status} booking cannot be changed to ${status}`);
  if (status === 'completed' && booking.travelDate > new Date()) throw new ApiError(422, 'A tour can be completed only after its travel date');

  // Matching on the old status means a double click cannot release seats twice.
  const updated = await Booking.findOneAndUpdate(
    { _id: id, status: booking.status },
    { status, $push: { statusHistory: { status, note, by: userId } } },
    { new: true },
  );
  if (!updated) throw new ApiError(409, 'This booking was just changed by someone else. Please refresh');
  if (status === 'cancelled') await changeSeats(updated.package, updated.departureId, updated.adults + updated.children);
  void sendBookingEmail(updated);
  return updated;
}

// Customers prove ownership with the booking code plus the phone number used to book.
export async function findForCustomer({ code, phone }) {
  const booking = await Booking.findOne({ code: code.toUpperCase(), 'contact.phone': phone }).populate('package', 'slug images requiredDocuments days nights');
  if (!booking) throw new ApiError(404, 'No booking matches this code and phone number');
  return booking;
}
