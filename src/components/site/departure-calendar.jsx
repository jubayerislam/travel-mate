'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { dayInput } from '@/lib/format';
import { cn } from '@/lib/utils';

const pad = (n) => String(n).padStart(2, '0');
const label = (date, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(date);
// Days with a departure carry a stitch. The week starts on Sunday, so the Friday and Saturday weekend sits together.
export function DepartureCalendar({ value, onSelect, departures }) {
  const today = dayInput();
  const [month, setMonth] = useState((value || departures.find((d) => d >= today) || today).slice(0, 7));
  const [y, m] = month.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const leaving = new Set(departures);
  const move = (by) => { const d = new Date(Date.UTC(y, m - 1 + by, 1)); setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`); };
  const arrow = 'grid size-11 place-items-center rounded-md transition-colors hover:bg-muted disabled:opacity-30';
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" className={arrow} aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => move(-1)}><ChevronLeft className="size-5" /></button>
        <p className="text-xl font-bold" aria-live="polite">{label(first, { month: 'long' })} {y}</p>
        <button type="button" className={arrow} aria-label="Next month" onClick={() => move(1)}><ChevronRight className="size-5" /></button>
      </div>
      <div className="mt-1 grid grid-cols-7 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => <span key={d} aria-hidden className={cn('py-2 text-sm', i > 4 ? 'font-semibold text-accent' : 'text-muted-foreground')}>{d}</span>)}
        {Array.from({ length: first.getUTCDay() }, (_, i) => <span key={`gap${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${month}-${pad(i + 1)}`;
          const on = iso === value;
          return (
            <button key={iso} type="button" disabled={iso < today} aria-pressed={on} aria-label={`${label(new Date(iso), { day: 'numeric', month: 'long' })}${leaving.has(iso) ? ', a tour leaves' : ''}`} onClick={() => onSelect(iso)}
              className={cn('relative h-11 rounded-md text-lg tabular-nums transition-colors disabled:opacity-30', leaving.has(iso) && 'font-bold', on ? 'bg-primary text-white' : 'enabled:hover:bg-secondary')}>
              {i + 1}{leaving.has(iso) && <span className={cn('absolute bottom-1.5 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full', on ? 'bg-white' : 'bg-accent')} aria-hidden />}
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 border-t pt-3 text-muted-foreground"><span className="h-0.5 w-4 rounded-full bg-accent" aria-hidden />A tour leaves on this day</p>
    </div>
  );
}
