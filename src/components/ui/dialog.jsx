'use client';
import { X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import { cn } from '@/lib/utils';
import { Button } from './button';

export function Dialog({ open, onOpenChange, title, description, children, className, side }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-foreground/45 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <D.Content {...(!description && { "aria-describedby": undefined })}
          className={cn(
            'fixed z-50 overflow-y-auto bg-background p-5 shadow-xl duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in',
            side
              ? 'inset-y-0 left-0 w-72 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left'
              : 'top-1/2 left-1/2 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl sm:p-6 data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            className,
          )}
        >
          <div className="mb-4 pr-10">
            <D.Title className="text-xl">{title}</D.Title>
            {description && <D.Description className="mt-1 text-sm text-muted-foreground">{description}</D.Description>}
          </div>
          <D.Close asChild><Button variant="ghost" size="icon" className="absolute top-3 right-3" aria-label="Close"><X /></Button></D.Close>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export function ConfirmDialog({ open, onOpenChange, title, description, action, onConfirm, loading, destructive = true, children }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} description={description} className="max-w-md">
      {children}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={() => onOpenChange(false)}>Go back</Button>
        <Button variant={destructive ? 'destructive' : 'default'} loading={loading} onClick={onConfirm}>{action}</Button>
      </div>
    </Dialog>
  );
}
