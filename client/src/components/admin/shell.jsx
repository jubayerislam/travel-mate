'use client';
import { BarChart3, Bell, CalendarCheck, Compass, CreditCard, ExternalLink, LayoutDashboard, LogOut, MapPin, Menu, Package, Receipt, Settings, Star, UserCog, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { Logo } from '@/components/site/logo';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ErrorState, Skeleton } from '@/components/ui/state';
import { useApi } from '@/hooks/use-api';
import { api } from '@/lib/api';
import { ROLES } from '@/lib/constants';
import { cn } from '@/lib/utils';

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);
// Mirrors the API's role rules so people only see buttons that will work.
export const useCan = () => { const { role } = useUser(); return (...roles) => role === 'owner' || roles.includes(role); };

const FINANCE = ['manager', 'accountant'];
const NAV = [
  ['Overview', [['/admin', 'Dashboard', LayoutDashboard, FINANCE], ['/admin/bookings', 'Bookings', CalendarCheck], ['/admin/customers', 'Customers', Users]]],
  ['Tours', [['/admin/packages', 'Packages', Package], ['/admin/destinations', 'Destinations', MapPin], ['/admin/guides', 'Tour guides', Compass], ['/admin/reviews', 'Reviews', Star, ['manager']]]],
  ['Money', [['/admin/payments', 'Payments', CreditCard, FINANCE], ['/admin/expenses', 'Expenses', Receipt, FINANCE], ['/admin/reports', 'Reports', BarChart3, FINANCE]]],
  ['Agency', [['/admin/staff', 'Staff', UserCog, []], ['/admin/settings', 'Settings', Settings]]],
];
function Nav({ user, pathname, onNavigate, dark }) {
  return (
    <nav aria-label="Admin" className="space-y-5">
      {NAV.map(([group, items]) => {
        const visible = items.filter(([, , , roles]) => !roles || user.role === 'owner' || roles.includes(user.role));
        return visible.length > 0 && <div key={group}><p className="mb-1 px-3 text-sm font-medium opacity-70">{group}</p>{visible.map(([href, label, Icon]) => {
          const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
          return <Link key={href} href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={cn('flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors', active ? (dark ? 'bg-white text-ink' : 'bg-primary text-white') : dark ? 'hover:bg-ink-raised' : 'hover:bg-secondary')}><Icon className="size-4" aria-hidden />{label}</Link>;
        })}</div>;
      })}
    </nav>
  );
}
export function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: user, error, reload } = useApi('/auth/me');
  const bell = useApi(user ? '/admin/notifications?limit=1' : null);
  const { reload: refreshBell } = bell;
  useEffect(() => { if (error?.status === 401) router.replace('/admin/login'); }, [error, router]);
  useEffect(() => { refreshBell(); const t = setInterval(refreshBell, 60_000); return () => clearInterval(t); }, [pathname, refreshBell]);
  if (error && error.status !== 401) return <ErrorState error={error} onRetry={reload} />;
  if (!user) return <div className="p-8" role="status" aria-label="Loading"><Skeleton className="h-10 w-64" /></div>;
  const unread = bell.meta?.unread ?? 0;
  async function signOut() { try { await api.post('/auth/logout'); } finally { window.location.assign('/admin/login'); } }
  const nav = (dark) => <Nav dark={dark} user={user} pathname={pathname} onNavigate={() => setOpen(false)} />;
  return (
    <UserContext.Provider value={user}>
      <div className="min-h-dvh bg-muted lg:grid lg:grid-cols-[15rem_1fr]">
        <aside className="sticky top-0 hidden h-dvh overflow-y-auto bg-ink p-3 text-white lg:block"><div className="mb-6 px-3 pt-2"><Logo name="TravelMate" /></div>{nav(true)}</aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6">
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></Button>
            <Button asChild variant="ghost" size="sm" className="mr-auto"><Link href="/" target="_blank"><ExternalLink aria-hidden /><span className="hidden sm:inline">View website</span></Link></Button>
            <Button asChild variant="ghost" size="icon" className="relative"><Link href="/admin/notifications" aria-label={`Notifications, ${unread} unread`}><Bell />{unread > 0 && <span className="absolute top-1 right-0.5 min-w-4.5 rounded-full bg-destructive px-1 text-center text-[11px] leading-4.5 text-white">{unread > 99 ? '99+' : unread}</span>}</Link></Button>
            <div className="hidden px-2 text-right text-sm leading-tight sm:block"><p className="font-semibold">{user.name}</p><p className="text-muted-foreground">{ROLES[user.role]}</p></div>
            <Button variant="ghost" size="icon" aria-label="Sign out" title="Sign out" onClick={signOut}><LogOut /></Button>
          </header>
          <Dialog side open={open} onOpenChange={setOpen} title="TravelMate">{nav(false)}</Dialog>
          <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </UserContext.Provider>
  );
}
export const PageHead = ({ title, description, children }) => <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h1 className="text-3xl">{title}</h1>{description && <p className="text-muted-foreground">{description}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>;
