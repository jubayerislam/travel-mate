import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

export const Skeleton = ({ className }) => <div aria-hidden className={cn('animate-pulse rounded-md bg-muted', className)} />;
export const LoadingRows = () => <div className="space-y-3 p-5" role="status" aria-label="Loading">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>;
export function Empty({ title, children, className }) {
  return <div className={cn('px-5 py-14 text-center', className)}><p className="font-display text-lg font-semibold">{title}</p>{children && <div className="mx-auto mt-1 max-w-md text-muted-foreground">{children}</div>}</div>;
}
export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-5 py-14 text-center">
      <CircleAlert className="text-destructive" aria-hidden /><p>{error.message}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
