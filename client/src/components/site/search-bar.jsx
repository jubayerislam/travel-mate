'use client';
import { LoaderCircle, MapPin, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Photo } from '@/components/ui/photo';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { query } from '@/lib/api';
import { formatDate, plural, taka } from '@/lib/format';
import { placeOf } from '@/lib/places';
import { cn } from '@/lib/utils';
import { DepartureCalendar } from './departure-calendar';

const option = 'flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-secondary aria-pressed:bg-secondary';
function Segment({ label, value, empty, open, onOpenChange, className, content, children }) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger className={cn('min-w-0 rounded-md px-4 py-3 text-left transition-colors hover:bg-muted data-[state=open]:bg-secondary sm:px-5', className)}>
        <span className="block text-sm text-muted-foreground">{label}</span>
        <span className={cn('block truncate text-xl leading-snug font-bold sm:text-2xl', !value && 'font-medium opacity-55')}>{value || empty}</span>
      </PopoverTrigger>
      <PopoverContent className={content}>{children}</PopoverContent>
    </Popover>
  );
}

// `keep` holds the other filters on the tours page, so a new search does not drop them.
export function SearchBar({ destinations, departures, values = {}, keep, className }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(null);
  const [typed, setTyped] = useState(values.q ?? '');
  const [trip, setTrip] = useState({ q: values.q ?? '', destination: values.destination ?? '', date: values.date ?? '', travelers: Number(values.travelers) || 0 });
  const segment = (name) => ({ open: open === name, onOpenChange: (v) => setOpen(v ? name : null) });
  const set = (next, then = null) => { setTrip((t) => ({ ...t, ...next })); setOpen(then); };
  const text = typed.trim();
  const bn = (d) => placeOf(d.slug)?.bn;
  const matches = destinations.filter((d) => !text || `${d.name} ${d.country} ${bn(d) ?? ''}`.toLowerCase().includes(text.toLowerCase()));
  const chosen = destinations.find((d) => d.slug === trip.destination);
  const pick = (d) => { setTyped(''); set({ destination: d?.slug ?? '', q: '' }); };
  const applyText = () => (matches.length === 1 ? pick(matches[0]) : set({ q: text, destination: '' }));
  function submit(e) {
    e.preventDefault();
    start(() => router.push(`/packages${query({ ...keep, ...trip, travelers: trip.travelers || '' })}`));
  }
  const people = trip.travelers;
  const step = 'grid size-12 place-items-center rounded-full border border-input text-2xl font-semibold transition-colors hover:border-primary hover:bg-secondary disabled:opacity-35';
  return (
    <form onSubmit={submit} role="search" aria-label="Find a tour" className={cn('grid grid-cols-2 gap-1 rounded-lg bg-white p-2 text-foreground shadow-2xl shadow-ink/20 lg:grid-cols-[1.7fr_1fr_1fr_auto] lg:items-stretch', className)}>
      <Segment {...segment('where')} label="Where to" value={chosen?.name ?? (trip.q && `“${trip.q}”`)} empty="Anywhere" className="col-span-2 lg:col-span-1" content="w-[min(28rem,calc(100vw-1.5rem))]">
        <div className="relative"><Search className="absolute top-3.5 left-3.5 size-5 text-muted-foreground" aria-hidden />
          <input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyText(); } }} aria-label="Search a place or a tour" placeholder="A place, beach, tea garden…" maxLength={100} className="h-12 w-full rounded-md bg-muted pr-3 pl-11 text-lg placeholder:text-muted-foreground" /></div>
        <ul className="mt-2">
          {!text && <li><button type="button" className={option} aria-pressed={!trip.destination && !trip.q} onClick={() => pick(null)}><span className="grid size-14 shrink-0 place-items-center rounded-md bg-ink text-white"><MapPin className="size-5" aria-hidden /></span><span className="text-lg font-bold">Anywhere</span></button></li>}
          {matches.map((d) => (
            <li key={d.slug}><button type="button" className={option} aria-pressed={d.slug === trip.destination} onClick={() => pick(d)}>
              <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-secondary"><Photo src={d.image} sizes="56px" /></span>
              <span className="min-w-0 flex-1 leading-tight"><span className="block text-lg font-bold">{d.name}</span><span className="text-muted-foreground">{d.fromPrice ? `${plural(d.packageCount, 'tour')} from ${taka(d.fromPrice)}` : 'Tours coming soon'}</span></span>
              {bn(d) && <span lang="bn" className="bn text-2xl text-primary" aria-hidden>{bn(d)}</span>}
            </button></li>))}
          {text && <li><button type="button" className={option} onClick={() => set({ q: text, destination: '' })}><span className="grid size-14 shrink-0 place-items-center rounded-md bg-ink text-white"><Search className="size-5" aria-hidden /></span><span className="min-w-0 truncate text-lg">Search all tours for <strong>{text}</strong></span></button></li>}
        </ul>
      </Segment>
      <Segment {...segment('when')} label="Leaving after" value={trip.date && formatDate(`${trip.date}T00:00:00+06:00`, { day: 'numeric', month: 'long' })} empty="Any date" className="lg:border-l" content="w-[min(23rem,calc(100vw-1.5rem))]">
        <DepartureCalendar value={trip.date} departures={departures} onSelect={(date) => set({ date })} />
        {trip.date && <button type="button" className="mt-2 h-11 w-full rounded-md font-semibold text-primary hover:bg-muted" onClick={() => set({ date: '' })}>Any date is fine</button>}
      </Segment>
      <Segment {...segment('who')} label="Travellers" value={people > 0 && plural(people, 'person', 'people')} empty="Any number" className="border-l" content="w-[min(20rem,calc(100vw-1.5rem))] p-5">
        <div className="flex items-center justify-between"><button type="button" className={step} aria-label="Fewer travellers" disabled={people < 1} onClick={() => setTrip((t) => ({ ...t, travelers: t.travelers - 1 }))}>−</button>
          <p className="text-center text-5xl leading-none font-bold tabular-nums" aria-live="polite">{people || 'Any'}</p>
          <button type="button" className={step} aria-label="More travellers" disabled={people >= 50} onClick={() => setTrip((t) => ({ ...t, travelers: t.travelers + 1 }))}>+</button></div>
        <p className="mt-4 text-center text-muted-foreground">We only show dates with enough seats for everyone.</p>
      </Segment>
      <button type="submit" disabled={pending} className="col-span-2 flex h-14 items-center justify-center gap-2.5 rounded-md bg-accent px-9 text-lg font-bold text-white transition-colors hover:bg-[#a3124b] lg:col-span-1 lg:h-auto">
        {pending ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Search className="size-5" aria-hidden />}Search
      </button>
    </form>
  );
}
