import { z } from 'zod';
import * as C from '../utils/constants.js';
import { normalizePhone } from '../utils/text.js';

export const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const idParam = z.object({ id });
const text = (label, max = 200, min = 1) => z.string({ error: `${label} is required` }).trim().min(min, min > 1 ? `${label} must be at least ${min} characters` : `${label} is required`).max(max, `${label} is too long`);
const optionalText = (max = 1000) => z.string().trim().max(max, 'This text is too long').optional();
const blank = (schema) => z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());
const phone = z.string({ error: 'Phone number is required' }).transform(normalizePhone).pipe(z.string().regex(/^01[3-9]\d{8}$/, 'Enter a valid Bangladeshi mobile number, such as 01712345678'));
const email = z.email('Enter a valid email address').max(200).toLowerCase();
const money = z.coerce.number({ error: 'Enter an amount' }).int('Use whole taka').min(0, 'Amount cannot be negative').max(100_000_000);
const positiveMoney = money.min(1, 'Amount must be more than 0');
const image = z.string().max(500).regex(/^(https:\/\/|\/images\/|\/api\/uploads\/)[^\s"'()]+$/, 'Upload an image');
const list = z.array(z.string().trim().min(1).max(300)).max(40).default([]);
const page = z.coerce.number().int().min(1).default(1);
const limit = z.coerce.number().int().min(1).max(100).default(20);
const flag = z.enum(['true', 'false']).transform((v) => v === 'true').optional();
const q = z.string().trim().max(100).optional();
const password = z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password must be 72 characters or fewer');

export const listQuery = z.object({ page, limit, q });
export const login = z.object({ email, password: z.string().min(1, 'Enter your password').max(200) });
export const changePassword = z.object({ currentPassword: z.string().min(1, 'Enter your current password').max(200), newPassword: password });
export const accountRegister = z.object({ name: text('Name', 100, 2), phone, email: blank(email), password });
export const accountLogin = z.object({ phone, password: z.string().min(1, 'Enter your password').max(200) });

export const packageQuery = z.object({
  page, q, limit: limit.default(9), destination: z.string().max(100).optional(), category: z.enum(C.CATEGORIES).optional(),
  maxPrice: blank(z.coerce.number().min(0)), date: blank(z.iso.date()), travelers: blank(z.coerce.number().int().min(1).max(100)),
  featured: flag, sort: z.enum(['newest', 'price', '-price', 'rating']).default('newest'),
});
export const packageBody = z.object({
  title: text('Title', 150), destination: id, category: z.enum(C.CATEGORIES), summary: text('Summary', 300), description: text('Description', 5000),
  days: z.coerce.number().int().min(1, 'At least 1 day').max(90), nights: z.coerce.number().int().min(0).max(90),
  price: positiveMoney, childPrice: money, regularPrice: blank(money),
  images: z.array(image).min(1, 'Add at least one image').max(12),
  itinerary: z.array(z.object({ title: text('Day title', 150), details: text('Day details', 2000) })).max(60).default([]),
  includes: list, excludes: list, requiredDocuments: list,
  departures: z.array(z.object({ _id: id.optional(), date: z.coerce.date({ error: 'Choose a date' }), seatsTotal: z.coerce.number().int().min(1, 'At least 1 seat').max(1000), guide: blank(id) })).max(60).default([]),
  featured: z.boolean().default(false), published: z.boolean().default(false),
});
export const publishBody = z.object({ published: z.boolean() });

const paymentMethod = z.enum(C.PAYMENT_METHODS, { error: 'Choose a payment method' });
export const bookingBody = z.object({
  packageId: id, departureId: id,
  adults: z.coerce.number().int().min(1, 'At least one adult is required').max(50), children: z.coerce.number().int().min(0).max(50).default(0),
  name: text('Name', 100, 2), phone, email: blank(email), address: optionalText(300), specialRequest: optionalText(), paymentMethod,
});
export const lookupBody = z.object({ code: z.string().trim().toUpperCase().regex(/^TM-[A-Z\d]{8}$/, 'Booking codes look like TM-AB12CD34'), phone });
export const customerPayment = lookupBody.extend({ amount: positiveMoney, method: z.enum(['bank', 'bkash', 'nagad']), transactionId: text('Transaction ID', 60, 4).toUpperCase() });
export const checkoutBody = lookupBody.extend({ amount: positiveMoney });
export const documentBody = lookupBody.extend({ label: text('Document name', 100) });
export const reviewBody = lookupBody.extend({ rating: z.coerce.number().int().min(1, 'Choose a rating').max(5), comment: text('Review', 1000, 10) });
export const contactBody = z.object({ name: text('Name', 100, 2), phone, email: blank(email), message: text('Message', 2000, 10) });

export const bookingQuery = listQuery.extend({ status: z.enum(C.BOOKING_STATUSES).optional(), package: id.optional(), due: flag });
export const statusBody = z.object({ status: z.enum(C.BOOKING_STATUSES), note: optionalText(300) });
export const bookingUpdate = z.object({ contact: z.object({ name: text('Name', 100, 2), phone, email: blank(email), address: optionalText(300) }), internalNote: optionalText(2000) });
export const paymentBody = z.object({ kind: z.enum(['payment', 'refund']).default('payment'), amount: positiveMoney, method: paymentMethod, transactionId: blank(z.string().trim().toUpperCase().max(60)), note: optionalText(300), paidAt: z.coerce.date().max(new Date(8.64e15)).default(() => new Date()) });
export const paymentQuery = listQuery.extend({ status: z.enum(C.PAYMENT_STATUSES).optional(), method: paymentMethod.optional() });
export const settleBody = z.object({ status: z.enum(['verified', 'rejected']) });

export const customerBody = z.object({ name: text('Name', 100, 2), phone, email: blank(email), address: optionalText(300), emergencyContact: optionalText(100), notes: optionalText(2000) });
export const destinationBody = z.object({ name: text('Name', 100), country: text('Country', 100), summary: text('Summary', 400), image, popular: z.boolean().default(false) });
export const expenseBody = z.object({ title: text('Title', 150), category: z.enum(C.EXPENSE_CATEGORIES), amount: positiveMoney, date: z.coerce.date({ error: 'Choose a date' }), package: blank(id), note: optionalText(500) });
export const guideBody = z.object({ name: text('Name', 100, 2), phone, languages: list, expertise: optionalText(200), dailyRate: money.default(0), active: z.boolean().default(true) });
const staffFields = { name: text('Name', 100, 2), email, phone, role: z.enum(C.ROLES), designation: text('Designation', 100), salary: money.default(0), active: z.boolean().default(true) };
export const staffCreate = z.object({ ...staffFields, password });
export const staffUpdate = z.object({ ...staffFields, password: blank(password) });
export const reviewUpdate = z.object({ approved: z.boolean() });
export const reportQuery = z.object({ months: z.coerce.number().int().min(1).max(24).default(12) });

const url = blank(z.url({ protocol: /^https?$/, error: 'Enter a full web address' }));
export const settingsBody = z.object({
  heroTitle: text('Hero title', 120), heroSubtitle: optionalText(300), aboutText: optionalText(5000),
  faqs: z.array(z.object({ question: text('Question', 200), answer: text('Answer', 1500) })).max(30),
  advancePercent: z.coerce.number().min(0).max(100), enabledPaymentMethods: z.array(paymentMethod).min(1, 'Enable at least one payment method'),
  cancellationPolicy: optionalText(3000), facebookUrl: url,
});
export const agencyBody = z.object({
  name: text('Agency name', 100), tagline: optionalText(150), phone, whatsapp: blank(phone), email, address: optionalText(300), licenseNo: optionalText(60),
  bankDetails: optionalText(500), bkashNumber: blank(phone), nagadNumber: blank(phone),
});
