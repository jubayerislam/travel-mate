'use client';
import { CalendarCheck, CreditCard, Mail, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHead } from '@/components/admin/shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Empty, ErrorState, LoadingRows } from '@/components/ui/state';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
const ICONS = { booking: CalendarCheck, payment: CreditCard, review: Star, contact: Mail };
export default function Notifications() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, meta, error, reload } = useApi(`/admin/notifications?page=${page}`);
  async function read(n) { try { await api.post(n ? `/admin/notifications/${n._id}/read` : '/admin/notifications/read'); if (n?.link) router.push(n.link); else reload(); } catch (err) { toast.error(err.message); } }
  return (
    <><PageHead title="Notifications">{meta?.unread > 0 && <Button variant="outline" onClick={() => read()}>Mark all as read</Button>}</PageHead>
      <Card className="overflow-hidden">{error ? <ErrorState error={error} onRetry={reload} /> : !data ? <LoadingRows /> : !data.length ? <Empty title="No notifications" /> : <ul className="divide-y">{data.map((n) => { const Icon = ICONS[n.type]; return <li key={n._id}><button type="button" onClick={() => read(n)} className={`flex w-full gap-4 p-4 text-left hover:bg-muted ${n.read ? '' : 'bg-secondary/60'}`}><Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /><span className="min-w-0 flex-1"><span className={n.read ? '' : 'font-semibold'}>{n.title}{!n.read && <span className="sr-only"> (unread)</span>}</span><span className="block break-words whitespace-pre-line text-muted-foreground">{n.body}</span></span><span className="text-sm whitespace-nowrap text-muted-foreground">{formatDateTime(n.createdAt)}</span></button></li>; })}</ul>}</Card>
      {meta?.pages > 1 && <div className="mt-4 flex justify-center gap-2"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" disabled={page >= meta.pages} onClick={() => setPage(page + 1)}>Next</Button></div>}</>
  );
}
