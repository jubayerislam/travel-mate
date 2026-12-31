// A moon boat that carries one figure per traveller. The hull is drawn last, so it hides their laps.
const COLOURS = ['#ff8ab5', '#f6c445', '#ffffff', '#6cc7d6', '#f0824f', '#a9cdc3'];
const SHOWN = 14;
const bezier = (a, b, c, d) => (t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t ** 2 * (1 - t) + d * t ** 3;
const [deckX, deckY] = [bezier(40, 110, 490, 560), bezier(70, 205, 205, 70)];
const wave = (y, shift) => `M${-500 + shift} ${y}${' q20 -11 40 0 t40 0'.repeat(20)}`;

function Person({ child, colour, x, y }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${child ? 0.72 : 1})`}>
      <g style={{ animation: 'board 0.5s cubic-bezier(0.34, 1.4, 0.64, 1) both' }}>
        <path d="M-23 40V-22c0-15 9-23 23-23s23 8 23 23V40Z" fill={colour} />
        <path d="M-15 -34 19 14" stroke="#08312f" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="5 6" opacity=".65" />
        <circle cy="-62" r="15" fill="#b97a50" />
        <path d="M-16 -62a16 17 0 0 1 32 0c-7-1-12-4-15-9-4 6-10 9-17 9Z" fill="#2b1613" />
      </g>
    </g>
  );
}
export function BoatParty({ adults, kids, className }) {
  const total = adults + kids;
  // Children sit between the adults. In a big group the boat shows a full crew and the counters give the number.
  const shownKids = total > SHOWN ? Math.min(kids, Math.max(SHOWN - adults, Math.round((SHOWN * kids) / total))) : kids;
  const shown = Math.min(total, SHOWN);
  const isKid = Array.from({ length: shown }, (_, i) => Math.floor(((i + 1) * shownKids) / shown) > Math.floor((i * shownKids) / shown));
  const gap = Math.min(54, 340 / Math.max(1, shown - 1));
  return (
    <svg viewBox="0 0 600 270" className={className} aria-hidden overflow="visible">
      <path d={wave(214, 0)} fill="none" stroke="var(--thread)" strokeWidth="2" strokeLinecap="round" strokeDasharray="9 8" opacity=".4" />
      <g style={{ transform: `translateY(${shown * 1.3}px)`, transition: 'transform 0.6s ease-out' }}><g style={{ animation: 'bob 5s ease-in-out infinite' }}>
        <path d="M94 150 78 6M106 154 104 14" stroke="#cfe3dc" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M79 14c14 2 14 14 26 12l2 20c-12 2-14-10-25-10ZM104 22c13 1 14 12 25 10v19c-11 2-13-9-25-9Z" fill="#f6c445" />
        {isKid.map((child, i) => {
          const x = 300 + (i - (shown - 1) / 2) * gap;
          let t = 0.5;
          for (let k = 0, step = 0.25; k < 12; k++, step /= 2) t += deckX(t) < x ? step : -step;
          return <Person key={i} child={child} colour={COLOURS[i % COLOURS.length]} x={Math.round(x * 10) / 10} y={Math.round(deckY(t) * 10) / 10} />;
        })}
        <path d="M40 70C110 205 490 205 560 70 540 300 60 300 40 70Z" fill="#fff" />
        <path d="M66 138C150 246 450 246 534 138" fill="none" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="13 11" />
      </g></g>
      <rect x="-500" y="236" width="1600" height="200" fill="var(--ink)" />
      {[234, 252, 270].map((y, i) => <path key={y} d={wave(y, i * 27)} fill="none" stroke={i ? 'var(--thread)' : '#6cc7d6'} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="9 8" opacity={1 - i * 0.3} />)}
    </svg>
  );
}
