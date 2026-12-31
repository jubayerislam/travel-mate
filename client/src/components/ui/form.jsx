'use client';
import { useId } from 'react';
import { cn } from '@/lib/utils';

const control = 'w-full rounded-md border border-input bg-background px-3 text-base transition-colors placeholder:text-muted-foreground/80 hover:border-ring/60 aria-invalid:border-destructive disabled:opacity-60';
export const Input = ({ className, ...props }) => <input className={cn(control, 'h-11', className)} {...props} />;
export const Textarea = ({ className, ...props }) => <textarea rows={3} className={cn(control, 'py-2', className)} {...props} />;
export const Select = ({ className, options, placeholder, children, ...props }) => (
  <select className={cn(control, 'h-11', className)} {...props}>
    {placeholder != null && <option value="">{placeholder}</option>}
    {options?.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
    {children}
  </select>
);

const KINDS = { textarea: Textarea, select: Select };
// Label, control, hint and error in one place, so every form reads and behaves the same.
export function Field({ label, error, hint, as = 'input', className, required, ...props }) {
  const id = useId();
  const Control = KINDS[as] ?? Input;
  const message = error?.message ?? error;
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}{!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      <Control id={id} aria-invalid={Boolean(message)} aria-describedby={message || hint ? `${id}-note` : undefined} {...props} />
      {(message || hint) && <p id={`${id}-note`} className={cn('text-sm', message ? 'text-destructive' : 'text-muted-foreground')}>{message || hint}</p>}
    </div>
  );
}
export function Checkbox({ label, className, ...props }) {
  return (
    <label className={cn('flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium', className)}>
      <input type="checkbox" className="size-4.5 accent-primary" {...props} />{label}
    </label>
  );
}
// A number field with large minus and plus buttons. Works with register() and with plain value/onChange.
export function Stepper({ label, note, error, value, onStep, min = 0, max = 100, className, ...props }) {
  const id = useId();
  const n = Number(value) || 0;
  const step = 'grid size-11 shrink-0 place-items-center text-xl font-semibold transition-colors hover:bg-muted disabled:opacity-35';
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-semibold">{label}{note && <span className="block font-normal text-muted-foreground">{note}</span>}</label>
      <div className={cn('flex items-center overflow-hidden rounded-md border border-input bg-background', error && 'border-destructive')}>
        <button type="button" className={step} aria-label={`Fewer ${label.toLowerCase()}`} disabled={n <= min} onClick={() => onStep(Math.max(min, n - 1))}>−</button>
        <input id={id} type="number" inputMode="numeric" min={min} max={max} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-note` : undefined} className="h-11 w-full min-w-0 [appearance:textfield] text-center text-lg font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none" {...(!props.name && { value })} {...props} />
        <button type="button" className={step} aria-label={`More ${label.toLowerCase()}`} disabled={n >= max} onClick={() => onStep(Math.min(max, n + 1))}>+</button>
      </div>
      {error && <p id={`${id}-note`} className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}
