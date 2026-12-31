import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
// The header's one solid button. On hover the small disc grows until its colour fills the pill.
export const BookingButton = ({ href, active, children }) => (
  <Link href={href} aria-current={active ? 'page' : undefined}
    className={cn('group relative isolate flex h-11 items-center overflow-hidden rounded-full px-4 font-semibold whitespace-nowrap text-white max-[345px]:px-3 max-[345px]:text-sm sm:h-12 sm:pr-1.5 sm:pl-6 sm:text-[1.05rem]', active ? 'bg-accent' : 'bg-ink')}>
    {children}
    <span className="relative ml-4 hidden size-9 place-items-center sm:grid">
      <span className="absolute inset-0 -z-10 rounded-full bg-white transition-[scale,background-color] duration-500 ease-out group-hover:scale-[10] group-hover:bg-accent" aria-hidden />
      <ArrowRight className="size-4.5 text-ink transition-[translate,color] duration-300 group-hover:translate-x-0.5 group-hover:text-white" strokeWidth={2.25} aria-hidden />
    </span>
  </Link>
);
