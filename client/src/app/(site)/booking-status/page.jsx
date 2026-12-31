import { BookingStatus } from '@/components/site/booking-status';
import { getSite } from '@/lib/server-api';
export const metadata = { title: 'My booking', robots: { index: false } };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const { agency, settings } = await getSite();
  const one = (v) => (typeof v === 'string' ? v : undefined);
  return <BookingStatus code={one(sp.code)} isNew={sp.new === '1'} payment={one(sp.payment)} agency={agency} settings={settings} />;
}
