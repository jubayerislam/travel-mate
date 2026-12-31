import { Payments } from '@/components/admin/payments';
export const metadata = { title: 'Payments' };
export default async function Page({ searchParams }) { const { status } = await searchParams; return <Payments key={status} initialStatus={['pending', 'verified', 'rejected'].includes(status) ? status : ''} />; }
