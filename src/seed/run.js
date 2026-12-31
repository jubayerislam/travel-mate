// Fills an empty database with demo data. Pass --reset to delete everything first.
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import { connectDb } from '../config/db.js';
import { env, isProd } from '../config/env.js';
import * as m from '../models/index.js';
import { bookingCode, uniqueSlug } from '../utils/text.js';
import * as data from './data.js';

const DAY = 86_400_000;
const fromNow = (days) => { const d = new Date(Date.now() + days * DAY); d.setUTCHours(1, 0, 0, 0); return d; }; // 7am in Dhaka

export async function seed({ email, password }) {
  await Promise.all(Object.values(m).map((Model) => Model.init()));
  const owner = await m.User.create({ name: 'Agency Owner', email, password, role: 'owner' });
  await m.Staff.create({ user: owner._id, phone: data.agency.phone, designation: 'Owner' });
  await m.Agency.create(data.agency);
  await m.Setting.create(data.settings);
  const guides = await m.TourGuide.create(data.guides);
  const places = [];
  for (const d of data.destinations) places.push(await m.Destination.create({ ...d, slug: await uniqueSlug(m.Destination, d.name) }));
  const packages = [];
  for (const [i, { place, dates, ...p }] of data.packages.entries()) {
    // Two past dates per tour give the demo some completed trips and reports.
    const all = [[-70 + i * 3, 30], [-25 + i, 30], ...dates];
    packages.push(await m.Package.create({
      ...p, slug: await uniqueSlug(m.Package, p.title), destination: places[place]._id, published: true,
      departures: all.map(([d, seats], n) => ({ date: fromNow(d), seatsTotal: seats, seatsLeft: seats, guide: guides[(i + n) % guides.length]._id })),
    }));
  }
  const customers = await m.Customer.create(data.people.map(([name, phone]) => ({ name, phone })));

  const methods = ['bkash', 'nagad', 'bank', 'cash'];
  const completed = [];
  for (let i = 0; i < 28; i++) {
    const pkg = packages[(i * 3) % packages.length];
    const customer = customers[(i * 5) % customers.length];
    const slot = i % 4;
    const dep = pkg.departures[Math.min(slot, pkg.departures.length - 1)];
    const past = dep.date < new Date();
    const status = past ? 'completed' : ['pending', 'confirmed', 'confirmed'][i % 3];
    const adults = 2 + (i % 3);
    const children = i % 2;
    const totalAmount = adults * pkg.price + children * pkg.childPrice;
    const advance = Math.round((totalAmount * 0.3) / 100) * 100;
    const paid = past ? totalAmount : status === 'confirmed' ? advance : 0;
    const createdAt = new Date(Math.min(dep.date.getTime() - (18 + i) * DAY, Date.now() - (i + 1) * 5 * 3600_000));
    const booking = await m.Booking.create({
      code: bookingCode(), customer: customer._id, package: pkg._id, departureId: dep._id, packageTitle: pkg.title, travelDate: dep.date,
      contact: { name: customer.name, phone: customer.phone }, adults, children, unitPrice: pkg.price, childUnitPrice: pkg.childPrice, totalAmount, paidAmount: paid,
      paymentMethod: methods[i % 4], status, statusHistory: [{ status: 'pending', at: createdAt }, ...(status !== 'pending' ? [{ status, at: createdAt }] : [])], createdAt,
    });
    await m.Package.updateOne({ _id: pkg._id, 'departures._id': dep._id }, { $inc: { 'departures.$.seatsLeft': -(adults + children) } });
    const pay = (amount, at, state = 'verified') => m.Payment.create({
      booking: booking._id, customer: customer._id, package: pkg._id, amount, method: methods[i % 4], status: state, paidAt: at, recordedBy: owner._id,
      ...(methods[i % 4] !== 'cash' && { transactionId: `DEMO${i}${amount}` }),
    });
    if (paid) await pay(advance, createdAt);
    if (past) await pay(totalAmount - advance, new Date(dep.date.getTime() - 3 * DAY));
    if (status === 'pending' && i % 2 === 0) {
      await pay(advance, createdAt, 'pending');
      await m.Notification.create({ type: 'payment', title: 'Payment to verify', body: `${customer.name} · ${booking.code}`, link: '/admin/payments?status=pending' });
    }
    if (status === 'pending') await m.Notification.create({ type: 'booking', title: `New booking: ${pkg.title}`, body: customer.name, link: `/admin/bookings/${booking.id}` });
    if (past) completed.push(booking);
  }

  for (const [i, comment] of data.comments.entries()) {
    const b = completed[i];
    await m.Review.create({ booking: b._id, package: b.package, name: b.contact.name, rating: i === 3 ? 4 : 5, comment, approved: true });
  }
  for (const pkg of packages) {
    const reviews = await m.Review.find({ package: pkg._id });
    if (reviews.length) await m.Package.updateOne({ _id: pkg._id }, { ratingCount: reviews.length, ratingAverage: reviews.reduce((s, r) => s + r.rating, 0) / reviews.length });
  }

  const expenses = [];
  for (const b of completed) {
    const at = new Date(b.travelDate.getTime() - 2 * DAY);
    expenses.push({ title: `Hotel: ${b.packageTitle}`, category: 'hotel', amount: Math.round(b.totalAmount * 0.4), date: at, package: b.package });
    expenses.push({ title: `Transport: ${b.packageTitle}`, category: 'transport', amount: Math.round(b.totalAmount * 0.25), date: at, package: b.package });
  }
  for (let i = 0; i < 4; i++) expenses.push({ title: 'Office rent', category: 'office', amount: 18000, date: fromNow(-i * 30 - 2) }, { title: 'Facebook ads', category: 'marketing', amount: 6500, date: fromNow(-i * 30 - 5) });
  await m.Expense.create(expenses.map((e) => ({ ...e, recordedBy: owner._id })));
  return owner;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (isProd) throw new Error('Demo data cannot be loaded in production');
  if (!env.SEED_OWNER_EMAIL || env.SEED_OWNER_PASSWORD.length < 8) throw new Error('Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD (8+ characters) in server/.env');
  await connectDb();
  if (process.argv.includes('--reset')) await mongoose.connection.dropDatabase();
  if (await m.User.exists({})) console.log('The database already has data. Run "npm run seed -- --reset" to delete it and start again.');
  else {
    await seed({ email: env.SEED_OWNER_EMAIL, password: env.SEED_OWNER_PASSWORD });
    console.log(`Demo data ready. Sign in as ${env.SEED_OWNER_EMAIL} with the SEED_OWNER_PASSWORD from server/.env`);
  }
  await mongoose.disconnect();
}
