import { plural } from '@/lib/format';
// Each departure's seats as a row of stitches: filled ones are taken.
export function Seats({ left, total, className = '' }) {
  return (
    <div className={className}>
      <p className={`font-semibold ${left > 0 && left <= 10 ? 'text-accent' : ''}`}>{left ? `${plural(left, 'seat')} left` : 'Full'}</p>
      <div className="relative mt-1.5 text-input" aria-hidden><div className="stitch-x h-1!" /><div className="stitch-x absolute inset-y-0 left-0 h-1! text-accent" style={{ width: `${((total - left) / total) * 100}%` }} /></div>
    </div>
  );
}
