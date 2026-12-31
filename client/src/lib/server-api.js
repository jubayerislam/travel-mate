import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';

const ORIGIN = process.env.API_ORIGIN || 'http://localhost:5001';
// Seats and prices change often, so public pages always read live data.
export async function load(path) {
  const res = await fetch(`${ORIGIN}/api/public${path}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API returned ${res.status} for ${path}`);
  return res.json();
}
export const getSite = cache(async () => (await load('/site')).data);
export const getPackage = cache(async (slug) => (await load(`/packages/${encodeURIComponent(slug)}`))?.data ?? null);

// Account pages forward only the customer's own cookie to the API.
export async function loadAccount(path) {
  const session = (await cookies()).get('tm_customer');
  if (!session) return null;
  const res = await fetch(`${ORIGIN}/api/account${path}`, { cache: 'no-store', headers: { cookie: `tm_customer=${session.value}` } });
  if (!res.ok) throw new Error(`API returned ${res.status} for account${path}`);
  return (await res.json()).data;
}
// The signed-in customer, or null for a guest.
export const getAccount = cache(() => loadAccount('/session'));
