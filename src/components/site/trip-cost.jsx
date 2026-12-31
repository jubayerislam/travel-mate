'use client';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { METHODS } from '@/lib/constants';
import { formatDate, plural, taka } from '@/lib/format';
import { placeOf } from '@/lib/places';
import { BoatParty } from './boat-party';

const MAX = 50;
const bnOf = (p) => placeOf(p.destination?.slug)?.bn;
function Counter({ label, price, value, min, onChange }) {
  const step = 'grid size-11 shrink-0 sm:size-12 place-items-center rounded-full border border-white/40 text-2xl font-semibold transition-colors enabled:hover:border-white enabled:hover:bg-white enabled:hover:text-ink disabled:opacity-30';
  return (
    <div role="group" aria-label={label}>
      <p className="text-lg font-semibold">{label} <span className="block font-normal whitespace-nowrap text-thread sm:inline">{taka(price).trim()} each</span></p>
      <div className="mt-2 flex items-center gap-1 sm:gap-4">
        <button type="button" className={step} aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output className="w-9 text-center text-4xl sm:w-14 sm:text-5xl leading-none font-bold tabular-nums" style={{ fontStretch: '80%' }}>{value}</output>
        <button type="button" className={step} aria-label={`More ${label.toLowerCase()}`} disabled={value >= MAX} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

export function TripCost({ packages, settings }) {
  const [slug, setSlug] = useState(packages[0]?.slug);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [open, setOpen] = useState(false);
  const pkg = packages.find((p) => p.slug === slug);
  if (!pkg) return null;
  const total = adults * pkg.price + children * pkg.childPrice;
  const advance = Math.ceil((total * settings.advancePercent) / 100);
  const next = pkg.departures.find((d) => d.seatsLeft > 0);
  return (
    <div className="grid overflow-hidden rounded-xl shadow-2xl shadow-ink/20 lg:grid-cols-[1.15fr_1fr]">
      <div className="relative flex flex-col overflow-hidden bg-ink p-6 text-white sm:p-10 lg:p-12">
        <h2 className="title">What will it cost, all of us together?</h2>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger aria-label={`Tour: ${pkg.title}. Change tour`} className="mt-7 flex w-full items-center gap-4 rounded-lg bg-ink-raised p-2.5 pr-5 text-left transition-colors hover:bg-primary">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-md"><Photo src={pkg.images[0]} sizes="56px" /></span>
            <span className="min-w-0 flex-1 text-xl leading-tight font-bold sm:text-2xl">{pkg.title}</span>
            <ChevronDown className="size-6 shrink-0" aria-hidden />
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)]">
            <ul>{packages.map((p) => (
              <li key={p.slug}><button type="button" aria-pressed={p.slug === slug} onClick={() => { setSlug(p.slug); setOpen(false); }} className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-secondary aria-pressed:bg-secondary">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-secondary"><Photo src={p.images[0]} sizes="56px" /></span>
                <span className="min-w-0 flex-1 leading-tight"><span className="block text-lg font-bold">{p.title}</span><span className="text-muted-foreground">{plural(p.days, 'day')}, {taka(p.price)} per adult</span></span>
                {bnOf(p) && <span lang="bn" className="bn hidden text-2xl text-primary sm:block" aria-hidden>{bnOf(p)}</span>}
              </button></li>))}</ul>
          </PopoverContent>
        </Popover>
        <BoatParty adults={adults} kids={children} className="mx-auto my-auto w-full max-w-xl pt-10" />
        <div className="relative mt-8 flex justify-between gap-x-2">
          <Counter label="Adults" price={pkg.price} min={1} value={adults} onChange={setAdults} />
          <Counter label="Children" price={pkg.childPrice} min={0} value={children} onChange={setChildren} />
        </div>
      </div>

      <div className="relative flex flex-col bg-white">
        <div key={slug} className="relative flex min-h-60 flex-1 animate-in items-end overflow-hidden p-6 text-white duration-700 fade-in sm:min-h-72 sm:p-9">
          <Photo src={pkg.images[0]} alt={pkg.title} sizes="(min-width:1024px) 600px, 100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />
          <div className="relative">
            {bnOf(pkg) ? <p lang="bn" className="bn text-6xl sm:text-7xl">{bnOf(pkg)}</p> : <p className="text-4xl font-bold">{pkg.destination?.name}</p>}
            <p className="mt-3 text-lg leading-tight font-semibold">{plural(pkg.days, 'day')}, {plural(pkg.nights, 'night')}{next && <span className="ml-4 font-normal">Next group {formatDate(next.date, { day: 'numeric', month: 'long' })}</span>}</p>
          </div>
        </div>
        <div className="p-6 sm:p-9">
          <div aria-live="polite">
            <p className="text-lg text-muted-foreground">Total for {plural(adults, 'adult')}{children > 0 && ` and ${plural(children, 'child', 'children')}`}</p>
            <p key={total} className="mt-1 animate-in text-7xl leading-none font-bold tabular-nums duration-300 fade-in slide-in-from-bottom-2 sm:text-8xl" style={{ fontStretch: '78%' }}>{taka(total).trim()}</p>
          </div>
          <div className="relative -mx-6 my-7 sm:-mx-9" aria-hidden>
            <span className="absolute -top-3.5 -left-3.5 size-7 rounded-full bg-secondary lg:bg-ink" /><span className="absolute -top-3.5 -right-3.5 size-7 rounded-full bg-secondary" />
            <div className="stitch-x mx-6 text-accent" />
          </div>
          <dl className="grid grid-cols-2 gap-x-6">
            <div><dt className="text-muted-foreground">Now, to hold your seats</dt><dd className="mt-1 text-3xl font-bold text-accent tabular-nums">{taka(advance).trim()}</dd></div>
            <div><dt className="text-muted-foreground">Later, in parts, before you go</dt><dd className="mt-1 text-3xl font-bold tabular-nums">{taka(total - advance).trim()}</dd></div>
          </dl>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1.5">{pkg.includes.slice(0, 5).map((i) => <li key={i} className="flex items-center gap-1.5"><Check className="size-4 shrink-0 text-success" aria-hidden />{i}</li>)}</ul>
          <Button asChild variant="accent" size="lg" className="mt-7 w-full"><Link href={`/packages/${pkg.slug}?adults=${adults}&children=${children}#book`}>Choose a date<ArrowRight aria-hidden /></Link></Button>
          <p className="mt-3 text-center text-muted-foreground">Pay by {settings.enabledPaymentMethods.map((m) => METHODS[m]).join(', ')}</p>
        </div>
      </div>
    </div>
  );
}
