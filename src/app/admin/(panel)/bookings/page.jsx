import { Bookings } from '@/components/admin/bookings';
export const metadata = { title: 'Bookings' };
export default async function Page({ searchParams }) { const sp = await searchParams; return <Bookings key={JSON.stringify(sp)} initialDue={sp.due === 'true'} initialNew={sp.new === '1'} />; }
