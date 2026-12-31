import { redirect } from 'next/navigation';
import { AccountDoor, DoorLink, safeNext } from '@/components/site/account-door';
import { CustomerLogin } from '@/components/site/account-forms';
import { waLink } from '@/lib/format';
import { getAccount, getSite } from '@/lib/server-api';
export const metadata = { title: 'Sign in', robots: { index: false } };
export default async function Login({ searchParams }) {
  const next = safeNext((await searchParams).next);
  const [account, { agency }] = await Promise.all([getAccount(), getSite()]);
  if (account) redirect(next);
  const help = agency.whatsapp ? waLink(agency.whatsapp, 'Hello, I forgot my website password.') : `tel:${agency.phone}`;
  return (
    <AccountDoor title="Sign in" bn="স্বাগতম" intro="See your bookings, payments and documents in one place." image="/images/ratargul.jpg" alt="Two travellers in a boat at Ratargul, Sylhet"
      footer={<><p>New here? <DoorLink href={`/register?next=${encodeURIComponent(next)}`}>Create an account</DoorLink></p><p>Only have a booking code? <DoorLink href="/booking-status">Open your booking</DoorLink></p><p>Forgot your password? <DoorLink href={help}>Ask us to reset it</DoorLink></p></>}>
      <CustomerLogin next={next} />
    </AccountDoor>
  );
}
