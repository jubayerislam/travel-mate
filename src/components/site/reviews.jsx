import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

function Review({ r, showTour, large }) {
  return (
    <>
      <p className="flex gap-1" role="img" aria-label={`${r.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn(large ? 'size-6' : 'size-4', i < r.rating ? 'fill-star text-star' : 'opacity-40')} aria-hidden />)}</p>
      <blockquote className={large ? 'mt-5 text-3xl leading-[1.15] font-semibold text-balance sm:text-5xl' : 'mt-2 text-lg'}>{r.comment}</blockquote>
      <p className={cn('mt-3 opacity-80', large && 'mt-6 text-lg')}><span className="font-semibold">{r.name}</span>{showTour && r.package && `, ${r.package.title}`}</p>
    </>
  );
}
// With `lead`, the first review is set large and the rest sit under it.
export function Reviews({ reviews, showTour, lead }) {
  const rest = lead ? reviews.slice(1) : reviews;
  return (
    <>
      {lead && <figure className="max-w-5xl"><Review r={reviews[0]} showTour={showTour} large /></figure>}
      {rest.length > 0 && <ul className={cn('grid gap-x-10 gap-y-8', lead ? 'mt-14 md:grid-cols-3' : 'md:grid-cols-2')}>{rest.map((r) => <li key={r._id}><div className="stitch-x mb-5 text-accent" aria-hidden /><Review r={r} showTour={showTour} /></li>)}</ul>}
    </>
  );
}
