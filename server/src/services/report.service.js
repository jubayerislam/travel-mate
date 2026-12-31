import { Booking, Customer, Expense, Package, Payment } from '../models/index.js';
import { TIMEZONE } from '../utils/constants.js';

const signed = { $cond: [{ $eq: ['$kind', 'refund'] }, { $multiply: ['$amount', -1] }, '$amount'] };
const monthOf = (field) => ({ $dateToString: { date: field, format: '%Y-%m', timezone: TIMEZONE } });
const sum = async (Model, match, expr) => (await Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: expr } } }]))[0]?.total ?? 0;
const due = { $subtract: ['$totalAmount', '$paidAmount'] };
const OPEN = { status: { $in: ['pending', 'confirmed', 'completed'] } };

// First day of the month `back` months ago, at midnight in Dhaka (UTC+6, no daylight saving).
const monthStart = (back) => {
  const now = new Date(Date.now() + 6 * 3600_000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - back, 1) - 6 * 3600_000);
};
const monthKeys = (count) =>
  Array.from({ length: count }, (_, i) => new Date(monthStart(count - 1 - i).getTime() + 6 * 3600_000).toISOString().slice(0, 7));

export async function monthlyFinance(count) {
  const since = monthStart(count - 1);
  const [income, expenses] = await Promise.all([
    Payment.aggregate([{ $match: { status: 'verified', paidAt: { $gte: since } } }, { $group: { _id: monthOf('$paidAt'), total: { $sum: signed } } }]),
    Expense.aggregate([{ $match: { date: { $gte: since } } }, { $group: { _id: monthOf('$date'), total: { $sum: '$amount' } } }]),
  ]);
  const pick = (rows, key) => rows.find((r) => r._id === key)?.total ?? 0;
  return monthKeys(count).map((month) => {
    const i = pick(income, month);
    const e = pick(expenses, month);
    return { month, income: i, expenses: e, profit: i - e };
  });
}

export async function dashboard() {
  const now = new Date();
  const [bookings, customers, revenue, outstanding, pendingPayments, monthly, recent, upcoming] = await Promise.all([
    Booking.countDocuments(),
    Customer.countDocuments(),
    sum(Payment, { status: 'verified' }, signed),
    sum(Booking, OPEN, due),
    Payment.countDocuments({ status: 'pending' }),
    monthlyFinance(6),
    Booking.find().sort('-createdAt').limit(6),
    Package.aggregate([
      { $unwind: '$departures' },
      { $match: { 'departures.date': { $gte: now } } },
      { $sort: { 'departures.date': 1 } },
      { $limit: 5 },
      { $project: { title: 1, image: { $first: '$images' }, date: '$departures.date', seatsTotal: '$departures.seatsTotal', seatsLeft: '$departures.seatsLeft', departureId: '$departures._id' } },
    ]),
  ]);
  return { totals: { bookings, customers, revenue, outstanding, pendingPayments }, monthly, recent, upcoming };
}

export async function profitByTour() {
  const [packages, income, expenses, bookings] = await Promise.all([
    Package.find().select('title').lean(),
    Payment.aggregate([{ $match: { status: 'verified' } }, { $group: { _id: '$package', total: { $sum: signed } } }]),
    Expense.aggregate([{ $match: { package: { $ne: null } } }, { $group: { _id: '$package', total: { $sum: '$amount' } } }]),
    Booking.aggregate([{ $match: OPEN }, { $group: { _id: '$package', due: { $sum: due }, count: { $sum: 1 }, travelers: { $sum: { $add: ['$adults', '$children'] } } } }]),
  ]);
  const by = (rows) => new Map(rows.map((r) => [String(r._id), r]));
  const [i, e, b] = [by(income), by(expenses), by(bookings)];
  return packages
    .map((p) => {
      const key = String(p._id);
      const inc = i.get(key)?.total ?? 0;
      const exp = e.get(key)?.total ?? 0;
      return { _id: p._id, title: p.title, income: inc, expenses: exp, profit: inc - exp, due: b.get(key)?.due ?? 0, bookings: b.get(key)?.count ?? 0, travelers: b.get(key)?.travelers ?? 0 };
    })
    .sort((x, y) => y.profit - x.profit);
}

export async function reports(months) {
  const since = monthStart(months - 1);
  const [monthly, tours, methods, categories, statuses] = await Promise.all([
    monthlyFinance(months),
    profitByTour(),
    Payment.aggregate([{ $match: { status: 'verified', paidAt: { $gte: since } } }, { $group: { _id: '$method', total: { $sum: signed } } }, { $sort: { total: -1 } }]),
    Expense.aggregate([{ $match: { date: { $gte: since } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }]),
    Booking.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$status', total: { $sum: 1 } } }]),
  ]);
  return { monthly, tours, methods, categories, statuses };
}
