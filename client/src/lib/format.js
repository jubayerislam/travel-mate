const TZ = 'Asia/Dhaka';
// The thin space keeps the wide ৳ sign clear of the word before it.
export const taka = (n) => `\u2009${n < 0 ? '−' : ''}৳${Math.abs(Number(n) || 0).toLocaleString('en-IN')}`;
export const takaShort = (n) => {
  const v = Math.abs(n);
  const s = v >= 1e7 ? `${+(v / 1e7).toFixed(1)}Cr` : v >= 1e5 ? `${+(v / 1e5).toFixed(1)}L` : v >= 1e3 ? `${+(v / 1e3).toFixed(1)}k` : v;
  return `${n < 0 ? '−' : ''}৳${s}`;
};
export const formatDate = (d, options = { day: 'numeric', month: 'short', year: 'numeric' }) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...options }).format(new Date(d)) : '');
export const formatDateTime = (d) => formatDate(d, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
export const formatMonth = (key) => new Intl.DateTimeFormat('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(`${key}-01T00:00:00Z`));
export const dayInput = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(d));
// Unique days with free seats, as YYYY-MM-DD in Dhaka time.
export const departureDays = (packages) => [...new Set(packages.flatMap((p) => p.departures.filter((d) => d.seatsLeft > 0).map((d) => dayInput(d.date))))].sort();
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const waLink = (phone, text) => `https://wa.me/88${phone}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
