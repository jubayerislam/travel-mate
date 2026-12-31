'use client';
import { useState } from 'react';
import { Photo } from '@/components/ui/photo';
import { cn } from '@/lib/utils';
// The tour's opening scene. Children sit on top of the current photo.
export function Gallery({ images, title, children }) {
  const [active, setActive] = useState(0);
  return (
    <section className="relative flex min-h-[34rem] flex-col justify-end overflow-hidden bg-ink text-white sm:min-h-[min(78svh,44rem)]">
      <Photo key={active} src={images[active]} alt={`${title}, photo ${active + 1}`} preload={active === 0} className="animate-in fade-in duration-700" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 via-45% to-transparent" />
      <div className="wrap relative flex flex-col items-start gap-6 pt-40 pb-10">
        <div className="min-w-0">{children}</div>
        {images.length > 1 && <div className="flex gap-3">{images.map((src, i) => <button key={src} type="button" onClick={() => setActive(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === active} className={cn('relative h-16 w-22 shrink-0 overflow-hidden rounded-md border-2 transition-opacity', i === active ? 'border-white' : 'border-transparent opacity-70 hover:opacity-100')}><Photo src={src} sizes="96px" /></button>)}</div>}
      </div>
    </section>
  );
}
