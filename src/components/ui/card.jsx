import { cn } from '@/lib/utils';
export const Card = ({ className, ...props }) => <div className={cn('rounded-xl border bg-card', className)} {...props} />;
export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 px-5 pt-5', className)}>
      <div><h2 className="text-lg">{title}</h2>{description && <p className="text-sm text-muted-foreground">{description}</p>}</div>
      {action}
    </div>
  );
}
