'use client';
import { Menu, Phone } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { BookingButton } from './booking-button';
import { Logo } from './logo';

const LINKS = [['/packages', 'Tours'], ['/destinations', 'Destinations'], ['/about', 'About'], ['/faq', 'FAQ'], ['/contact', 'Contact']];
export function Header({ agency, account }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const overPhoto = pathname === '/' && !scrolled;
  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 24);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);
  const link = ([href, label], big) => {
    const active = pathname.startsWith(href);
    return (
      <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
        className={cn('relative font-semibold', big ? 'py-3 text-2xl' : 'px-3 py-2 after:stitch-x after:absolute after:inset-x-3 after:bottom-1 after:text-accent after:opacity-0 after:transition-opacity hover:after:opacity-100', active && (big ? 'text-accent' : 'after:opacity-100'))}>{label}</Link>
    );
  };
  return (
    <header className={cn('top-0 z-40 w-full transition-colors duration-300', pathname === '/' ? 'fixed' : 'sticky', overPhoto ? 'bg-transparent' : 'border-b bg-background')}>
      <div className="wrap flex h-18 items-center gap-3 sm:gap-6">
        <Link href="/"><Logo name={agency.name} /></Link>
        <nav aria-label="Main" className="ml-4 hidden flex-1 lg:flex">{LINKS.map((l) => link(l))}</nav>
        <div className="ml-auto flex items-center gap-2">
          <a href={`tel:${agency.phone}`} className="hidden items-center gap-2 px-3 font-semibold xl:flex"><Phone className="size-4" aria-hidden />{agency.phone}</a>
          {!account && <Link href="/login" className="hidden px-3 py-2 font-semibold hover:text-accent sm:block">Sign in</Link>}
          <BookingButton href={account ? '/account' : '/booking-status'} active={pathname.startsWith(account ? '/account' : '/booking-status')}>{account ? 'My trips' : 'My booking'}</BookingButton>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-6!" /></Button>
        </div>
      </div>
      <Dialog side open={open} onOpenChange={setOpen} title={agency.name}><nav aria-label="Mobile" className="flex flex-col">{[...LINKS, account ? ['/account', 'My account'] : ['/login', 'Sign in']].map((l) => link(l, true))}</nav><a href={`tel:${agency.phone}`} className="mt-6 flex items-center gap-2 border-t pt-6 font-semibold"><Phone className="size-4" aria-hidden />{agency.phone}</a></Dialog>
    </header>
  );
}
