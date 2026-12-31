// A moon boat over one row of running stitch.
export const Logo = ({ name, className = '' }) => (
  <span className={`flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight ${className}`} style={{ fontStretch: '88%' }}>
    <svg viewBox="0 0 32 24" className="h-6 w-8" aria-hidden><path d="M3 1c1.5 18 24.5 18 26 0-4 9-22 9-26 0Z" fill="currentColor" /><path d="M4 21.5h24" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="4.5 5.25" /></svg>
    {name}
  </span>
);
