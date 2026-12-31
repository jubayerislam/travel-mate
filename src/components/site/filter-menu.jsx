'use client';
import { Check, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
// A small menu of links, so every filter state has its own address. items: [{ label, href, active }]
export function FilterMenu({ label, items, highlight }) {
  return (
    <Popover>
      <PopoverTrigger className={cn('flex h-11 items-center gap-2 rounded-full border px-4 font-semibold whitespace-nowrap transition-colors', highlight ? 'border-primary bg-primary text-white' : 'border-input hover:border-primary')}>{label}<ChevronDown className="size-4" aria-hidden /></PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-2">{items.map((i) => <PopoverClose asChild key={i.label}><Link href={i.href} scroll={false} aria-current={i.active || undefined} className="flex h-11 items-center justify-between rounded-md px-3 text-lg hover:bg-secondary aria-[current]:font-bold">{i.label}{i.active && <Check className="size-5 text-accent" aria-hidden />}</Link></PopoverClose>)}</PopoverContent>
    </Popover>
  );
}
