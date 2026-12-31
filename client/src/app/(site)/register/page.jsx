import { redirect } from 'next/navigation';
import { AccountDoor, DoorLink, safeNext } from '@/components/site/account-door';
import { CustomerRegister } from '@/components/site/account-forms';
import { getAccount } from '@/lib/server-api';
export const metadata = { title: 'Create an account', robots: { index: false } };
export default async function Register({ searchParams }) {
  const next = safeNext((await searchParams).next);
  if (await getAccount()) redirect(next);
  return (
    <AccountDoor title="Create an account" bn="সঙ্গে থাকুন" intro="Keep every trip together and book faster next time." image="/images/sylhet-tea.jpg" alt="Tea garden in Sylhet"
      footer={<p>Already have an account? <DoorLink href={`/login?next=${encodeURIComponent(next)}`}>Sign in</DoorLink></p>}>
      <CustomerRegister next={next} />
    </AccountDoor>
  );
}
