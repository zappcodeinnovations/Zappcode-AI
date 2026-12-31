import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Bot, Layers, ShoppingCart, TrendingUp, TriangleAlert } from 'lucide-react';

const HOLD_MS = 4500;
const BLUE = '#2563EB';
const ORANGE = '#EA580C';

// Drawn examples, not client data: `past` is what happened, `next` is what the model expects.
const views = [
  { icon: TrendingUp, q: 'What will sell next?', past: 'M0 132 L40 120 L80 126 L120 102 L160 108 L200 88', next: 'M200 88 L240 72 L280 78 L320 46 L360 24', mark: { x: 320, y: 46 }, verdict: 'Demand is climbing into the season.', action: 'Stock up before it arrives' },
  { icon: TriangleAlert, q: 'What could run out?', past: 'M0 34 L40 46 L80 58 L120 70 L160 86 L200 98', next: 'M200 98 L240 112 L280 130 L320 148 L360 158', mark: { x: 280, y: 130 }, verdict: 'Stock drops under the safety line soon.', action: 'Reorder now' },
  { icon: Layers, q: 'What are you overstocking?', past: 'M0 104 L40 86 L80 70 L120 62 L160 52 L200 46', next: 'M200 46 L240 44 L280 40 L320 42 L360 38', mark: { x: 280, y: 40 }, verdict: 'Stock is piling up above what sells.', action: 'Hold the next order' },
  { icon: ShoppingCart, q: 'What should you purchase next?', past: 'M0 40 L60 96 L60 44 L140 112 L140 56 L200 100', next: 'M200 100 L240 128 L240 52 L320 112 L320 60 L360 92', mark: { x: 240, y: 128 }, verdict: 'The reorder point is coming up.', action: 'Place the order ahead of lead time' },
];

export default function ForecastConsole() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  const [hover, setHover] = useState(false);
  const running = inView && !reduce && !picked && !hover;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % views.length), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [running, active]);

  const view = views[active];
  const safety = active === 1;

  return (
    <div ref={ref} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white text-left">
      <div className="flex items-center justify-between gap-3 bg-[#0F172A] px-4 py-3 text-white">
        <p className="flex items-center gap-2 text-sm font-bold"><Bot className="h-5 w-5 text-[#38BDF8]" /> Ask your data</p>
        <p className="text-[11px] text-slate-400">Illustrative example</p>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3">
        {views.map(({ icon: Icon, q }, i) => (
          <button key={q} type="button" aria-pressed={i === active} onClick={() => { setActive(i); setPicked(true); }} className="ld-ask relative flex items-center gap-2 overflow-hidden rounded-xl border px-3 py-2.5 text-left text-[13px] font-bold leading-snug">
            <Icon className="h-4 w-4 shrink-0" />
            {q}
            {i === active && running && <span aria-hidden="true" className="ld-timer" style={{ animationDuration: `${HOLD_MS}ms` }} />}
          </button>
        ))}
      </div>

      <svg viewBox="-6 0 372 176" className="h-[clamp(130px,25vh,240px)] w-full px-3" aria-hidden="true" fill="none">
        {[24, 68, 112, 156].map((y) => <path key={y} d={`M0 ${y} H360`} stroke="#EEF2F8" />)}
        <path d="M200 8 V170" stroke="#94A3B8" strokeDasharray="3 4" />
        <text x="194" y="16" textAnchor="end" fontSize="10" fill="#64748B">Past</text>
        <text x="206" y="16" fontSize="10" fill={ORANGE}>Forecast</text>
        {safety && <path d="M0 122 H360" stroke={ORANGE} strokeWidth="1.5" strokeDasharray="6 5" />}
        <g key={active}>
          <path d={view.past} pathLength={1} className="ld-draw" stroke={BLUE} strokeWidth="3" strokeLinejoin="round" />
          <path d={view.next} pathLength={1} className="ld-draw ld-draw-next" stroke={ORANGE} strokeWidth="3" strokeLinejoin="round" />
          <circle className="ld-mark" cx={view.mark.x} cy={view.mark.y} r="6" fill="#fff" stroke={ORANGE} strokeWidth="3" />
        </g>
      </svg>

      <div key={active} aria-live={picked ? 'polite' : 'off'} className="ld-verdict m-3 rounded-2xl bg-[#F4F5FA] px-4 py-3">
        <p className="text-[13px] text-slate-600">{view.verdict}</p>
        <p className="mt-0.5 text-base font-bold text-[#0B1030]">{view.action}</p>
      </div>
    </div>
  );
}
