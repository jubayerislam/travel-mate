import crypto from 'node:crypto';

export const slugify = (text) =>
  text.toLowerCase().normalize('NFKD').replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'item';

export async function uniqueSlug(Model, text, excludeId) {
  const base = slugify(text);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const clash = await Model.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) });
    if (!clash) return slug;
  }
}

// No 0/O/1/I so codes can be read out over the phone.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const bookingCode = () => `TM-${Array.from({ length: 8 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('')}`;

export const normalizePhone = (value) => value.replace(/[\s-]/g, '').replace(/^\+?88(?=01)/, '');
export const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const taka = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
export const formatDate = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(d));
