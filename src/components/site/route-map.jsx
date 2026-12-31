'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { MAP, OUTLINE, project, QUILT, RIVERS } from '@/lib/bangladesh-map';
import { plural, taka } from '@/lib/format';
import { DHAKA, kmFromDhaka, placeOf } from '@/lib/places';
import { cn } from '@/lib/utils';

const START = project(DHAKA.lat, DHAKA.lng);
// Routes abroad leave the map at its edge, in the true direction of travel.
function endOf(place) {
  const [x, y] = project(place.lat, place.lng);
  const [dx, dy] = [x - START[0], y - START[1]];
  const t = Math.min(1, dx > 0 ? (MAP.width - START[0]) / dx : dx < 0 ? -START[0] / dx : 1, dy > 0 ? (MAP.height - START[1]) / dy : dy < 0 ? -START[1] / dy : 1);
  return [START[0] + dx * t, START[1] + dy * t];
}
function curve([x, y]) {
  const [dx, dy] = [x - START[0], y - START[1]];
  return `M${START} Q${START[0] + dx / 2 + dy * 0.16} ${START[1] + dy / 2 - dx * 0.16} ${x} ${y}`;
}

export function RouteMap({ destinations, start }) {
  const [slug, setSlug] = useState(start ?? destinations[0]?.slug);
  const active = destinations.find((d) => d.slug === slug);
  if (!active) return null;
  const place = placeOf(active.slug);
  const groups = [['Inside Bangladesh', destinations.filter((d) => d.country === 'Bangladesh')], ['Further away', destinations.filter((d) => d.country !== 'Bangladesh')]].filter((g) => g[1].length);
  const pins = groups[0][1].filter((d) => d.country === 'Bangladesh').map((d) => ({ ...d, place: placeOf(d.slug) })).filter((d) => d.place);
  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.05fr]">
      <div className="order-2 min-w-0 lg:order-1 lg:pt-8">
        <div className="space-y-5">
          {groups.map(([title, items]) => (
            <div key={title}><h3 className="text-base text-thread">{title}</h3>
              <div className="mt-2 flex flex-wrap gap-2">{items.map((d) => (
                <button key={d.slug} type="button" aria-pressed={d.slug === slug} onClick={() => setSlug(d.slug)}
                  className={cn('h-11 rounded-md border px-4 font-semibold transition-colors', d.slug === slug ? 'border-white bg-white text-ink' : 'border-white/30 hover:border-white hover:bg-white/10')}>{d.name}</button>
              ))}</div>
            </div>
          ))}
        </div>
        <div key={slug} aria-live="polite" className="mt-8 grid animate-in gap-6 duration-500 fade-in sm:grid-cols-[15rem_1fr]">
          <div className="relative aspect-[4/3] rounded-lg border-2 border-dashed border-petal p-2 sm:aspect-[4/5]"><div className="relative size-full overflow-hidden rounded-sm"><Photo src={active.image} alt={active.name} sizes="(min-width:640px) 240px, 100vw" /></div></div>
          <div className="flex flex-col items-start">
            {place && <p lang="bn" className="bn text-5xl sm:text-6xl">{place.bn}</p>}
            <p className="mt-1 text-xl font-semibold">{active.name}{place && <span className="font-normal text-thread">, about {kmFromDhaka(place).toLocaleString('en-IN')} km from Dhaka in a straight line</span>}</p>
            <p className="mt-3 text-lg text-white/85">{active.summary}</p>
            {active.nextDate && <p className="mt-3 text-lg">Next group leaves <strong>{active.nextDate}</strong></p>}
            <Button asChild variant="light" size="lg" className="mt-6"><Link href={`/packages?destination=${active.slug}`}>{active.fromPrice ? `${plural(active.packageCount, 'tour')} from ${taka(active.fromPrice)}` : 'Tours coming soon'}<ArrowRight aria-hidden /></Link></Button>
          </div>
        </div>
      </div>
      <svg viewBox={`-6 -6 ${MAP.width + 12} ${MAP.height + 12}`} className="order-1 mx-auto max-h-[46rem] w-full max-w-md lg:order-2 lg:-mt-32 lg:max-w-none" role="img" aria-label={`Map of Bangladesh with the route from Dhaka to ${active.name}`}>
        <path d={OUTLINE} fill="var(--ink-raised)" stroke="#e6f3ef" strokeWidth="1.8" strokeLinejoin="round" />
        <path d={QUILT} fill="none" stroke="var(--thread)" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="5 5" opacity=".55" />
        <path d={RIVERS} fill="none" stroke="#6cc7d6" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        {place && <g key={slug}>
          <mask id="sew" maskUnits="userSpaceOnUse" x="-10" y="-10" width={MAP.width + 20} height={MAP.height + 20}><path d={curve(endOf(place))} pathLength="1" fill="none" stroke="#fff" strokeWidth="24" strokeDasharray="1" style={{ animation: 'sew 1.1s ease-out both' }} /></mask>
          <path d={curve(endOf(place))} fill="none" stroke="var(--ink)" strokeWidth="11" strokeLinecap="round" mask="url(#sew)" opacity=".55" />
          <path d={curve(endOf(place))} fill="none" stroke="var(--petal)" strokeWidth="5" strokeLinecap="round" strokeDasharray="13 11" mask="url(#sew)" />
        </g>}
        <g className="font-display" fontWeight="700" fontSize="25" fill="#fff" stroke="var(--ink)" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round" aria-hidden>
          <circle cx={START[0]} cy={START[1]} r="8" stroke="var(--ink)" strokeWidth="3" />
          <text x={START[0] - 15} y={START[1] + 8} textAnchor="end">{DHAKA.bn}</text>
          {pins.map((d) => {
            const [x, y] = project(d.place.lat, d.place.lng);
            const on = d.slug === slug;
            const left = x > 300;
            return <g key={d.slug} onClick={() => setSlug(d.slug)} className="cursor-pointer" fill={on ? 'var(--petal)' : '#fff'}>
              <rect x={left ? x - 130 : x - 20} y={y - 24} width="150" height="48" fill="transparent" stroke="none" />
              <circle cx={x} cy={y} r={on ? 11 : 7} strokeWidth="3" /><text x={left ? x - 18 : x + 18} y={y + 8} textAnchor={left ? 'end' : 'start'}>{d.place.bn}</text></g>;
          })}
        </g>
      </svg>
    </div>
  );
}
