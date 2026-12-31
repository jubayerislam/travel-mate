import { z } from 'zod';

const text = (label, min = 1) => z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).min(min, `${label} must be at least ${min} characters`);
export const required = text;
export const optional = z.string().trim().nullish().transform((v) => v || undefined);
export const phone = z.string({ error: 'Phone number is required' }).transform((v) => v.replace(/[\s-]/g, '').replace(/^\+?88(?=01)/, '')).pipe(z.string().regex(/^01[3-9]\d{8}$/, 'Enter a mobile number like 01712345678'));
export const optionalPhone = z.union([z.literal('').transform(() => undefined), z.undefined(), z.null().transform(() => undefined), phone]);
export const email = z.string({ error: 'Email is required' }).trim().pipe(z.email('Enter a valid email address'));
export const optionalEmail = z.union([z.literal('').transform(() => undefined), z.undefined(), z.null().transform(() => undefined), email]);
export const amount = z.coerce.number({ error: 'Enter an amount' }).int('Use whole taka').min(1, 'Amount must be more than 0');
export const count = (min = 0, label = 'Number') => z.coerce.number({ error: `Enter a number` }).int('Use a whole number').min(min, `${label} must be at least ${min}`);
export const optionalAmount = z.preprocess((v) => (v === '' || v == null ? undefined : v), amount.optional());
export const lines = z.union([z.string(), z.array(z.string())]).nullish().transform((v) => (Array.isArray(v) ? v : (v ?? '').split('\n')).map((s) => s.trim()).filter(Boolean));

export const traveller = { name: text('Name', 2), phone, email: optionalEmail, address: optional, specialRequest: optional };
export const bookingSchema = z.object({ ...traveller, departureId: text('Travel date'), adults: count(1, 'Adults'), children: count(0, 'Children'), paymentMethod: text('Payment method') });
export const lookupSchema = z.object({ code: z.string().trim().toUpperCase().regex(/^TM-[A-Z\d]{8}$/, 'Codes look like TM-AB12CD34'), phone });
export const contactSchema = z.object({ name: text('Name', 2), phone, email: optionalEmail, message: text('Message', 10) });
