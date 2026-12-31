'use client';
import { Popover as P } from 'radix-ui';
import { cn } from '@/lib/utils';
export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverClose = P.Close;
export const PopoverContent = ({ className, align = 'start', ...props }) => (
  <P.Portal><P.Content align={align} sideOffset={12} collisionPadding={12} className={cn('z-50 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto rounded-lg bg-popover p-3 text-popover-foreground shadow-2xl ring-1 shadow-ink/25 ring-ink/10 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2', className)} {...props} /></P.Portal>
);
