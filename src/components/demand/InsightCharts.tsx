import { useRef } from 'react';
import type { ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

// Four small charts that draw themselves when they scroll into view: weekly sales, where the sales
// come from, gross sales down to net revenue, and weeks of stock cover. Every figure is made up.

const BLUE = '#2563EB';
const ORANGE = '#EA580C';
const PURPLE = '#7C3AED';
const TEAL = '#0E7490';
const GREEN = '#16A34A';
const RED = '#DC2626';
const EASE = [0.23, 1, 0.32, 1] as const;

function Card({ title, note, children }: { title: string; note: string; children: ReactNode }) {
    return (
        <li className="flex flex-col rounded-[22px] border-2 border-slate-200 bg-white p-5 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
            <h3 className="text-[16px] font-bold text-slate-900">{title}</h3>
            <p className="mb-3 text-[13px] text-slate-500">{note}</p>
            <div className="mt-auto">{children}</div>
        </li>
    );
}

// weekly sales, as bars with a line over them
const weeks = [34, 42, 38, 51, 47, 58, 54, 66, 61, 72, 69, 80];
const BW = 220;
const BH = 120;
const bx = (i: number) => 8 + i * ((BW - 16) / weeks.length);
const by = (v: number) => BH - 6 - (v / 90) * (BH - 14);
const trend = weeks.map((v, i) => `${i ? 'L' : 'M'} ${(bx(i) + 6).toFixed(1)} ${by(v * 0.92 + 4).toFixed(1)}`).join(' ');

function WeeklySales({ show, reduced }: { show: boolean; reduced: boolean }) {
    return (
        <svg viewBox={`0 0 ${BW} ${BH}`} className="h-auto w-full" fill="none" role="img" aria-label="Example bar chart of weekly sales rising over twelve weeks">
            {[30, 60, 90].map((v) => <line key={v} x1="0" x2={BW} y1={by(v)} y2={by(v)} stroke="#E2E8F0" strokeDasharray="3 4" />)}
            {weeks.map((v, i) => (
                <motion.rect
                    key={i} x={bx(i)} width="12" rx="3" y={by(v)} height={BH - 6 - by(v)} fill={BLUE} fillOpacity="0.85"
                    style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                    initial={{ scaleY: reduced ? 1 : 0 }} animate={{ scaleY: show ? 1 : 0 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.05, ease: EASE }}
                />
            ))}
            <motion.path d={trend} stroke={ORANGE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: show ? 1 : 0 }} transition={{ duration: 1.2, delay: 0.7, ease: 'easeInOut' }} />
        </svg>
    );
}

// where the sales come from, as a ring
const shares = [
    { name: 'Channel A', value: 48, tone: BLUE },
    { name: 'Channel B', value: 30, tone: ORANGE },
    { name: 'Website', value: 14, tone: PURPLE },
    { name: 'Other', value: 8, tone: TEAL },
];
const starts = shares.map((_, i) => shares.slice(0, i).reduce((sum, item) => sum + item.value, 0));
const R = 38;
const CIRC = 2 * Math.PI * R;

function Channels({ show, reduced }: { show: boolean; reduced: boolean }) {
    return (
        <div className="flex items-center gap-4">
            <svg viewBox="0 0 100 100" className="h-[104px] w-[104px] shrink-0 -rotate-90" fill="none" role="img" aria-label="Example ring chart of sales by channel">
                <circle cx="50" cy="50" r={R} stroke="#F1F5F9" strokeWidth="14" />
                {shares.map((share, i) => {
                    const from = starts[i];
                    return (
                        <motion.circle
                            key={share.name} cx="50" cy="50" r={R} stroke={share.tone} strokeWidth="14"
                            strokeDasharray={`${(share.value / 100) * CIRC - 1.5} ${CIRC}`} strokeDashoffset={-(from / 100) * CIRC}
                            initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: show ? 1 : 0 }} transition={{ duration: 0.5, delay: 0.15 + i * 0.25 }}
                        />
                    );
                })}
            </svg>
            <ul className="min-w-0 space-y-1.5 text-[12.5px] text-slate-600">
                {shares.map((share, i) => (
                    <motion.li key={share.name} className="flex items-center gap-2" initial={{ opacity: reduced ? 1 : 0, x: reduced ? 0 : -8 }} animate={{ opacity: show ? 1 : 0, x: show ? 0 : -8 }} transition={{ duration: 0.4, delay: 0.25 + i * 0.25 }}>
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: share.tone }} />
                        <span className="truncate">{share.name}</span>
                        <span className="ml-auto font-semibold tabular-nums text-slate-800">{share.value}%</span>
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}

// gross sales, the returns taken off, and what is left
function Waterfall({ show, reduced }: { show: boolean; reduced: boolean }) {
    const bars = [
        { label: 'Gross', top: 12, bottom: 100, tone: BLUE },
        { label: 'Returns', top: 12, bottom: 48, tone: RED },
        { label: 'Net', top: 48, bottom: 100, tone: GREEN },
    ];
    return (
        <svg viewBox="0 0 220 124" className="h-auto w-full" fill="none" role="img" aria-label="Example chart: gross sales, less returns, leaves net revenue">
            <line x1="0" x2="220" y1="100" y2="100" stroke="#CBD5E1" />
            {bars.map((bar, i) => (
                <g key={bar.label}>
                    <motion.rect
                        x={14 + i * 72} width="52" y={bar.top} height={bar.bottom - bar.top} rx="5" fill={bar.tone}
                        style={{ transformBox: 'fill-box', transformOrigin: i === 1 ? 'top' : 'bottom' }}
                        initial={{ scaleY: reduced ? 1 : 0 }} animate={{ scaleY: show ? 1 : 0 }} transition={{ duration: 0.7, delay: 0.2 + i * 0.5, ease: EASE }}
                    />
                    <text x={40 + i * 72} y="116" textAnchor="middle" fontSize="11" fill="#64748B">{bar.label}</text>
                </g>
            ))}
            <motion.line x1="66" x2="86" y1="12" y2="12" stroke="#94A3B8" strokeDasharray="3 3" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: show ? 1 : 0 }} transition={{ delay: 0.9 }} />
            <motion.line x1="138" x2="158" y1="48" y2="48" stroke="#94A3B8" strokeDasharray="3 3" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: show ? 1 : 0 }} transition={{ delay: 1.4 }} />
        </svg>
    );
}

// weeks of cover, the short ones in orange and red
const cover = [
    { name: 'Boots', weeks: 11 },
    { name: 'Loafers', weeks: 7 },
    { name: 'Sandals', weeks: 4 },
    { name: 'Sneakers', weeks: 2 },
];

function Cover({ show, reduced }: { show: boolean; reduced: boolean }) {
    return (
        <ul className="space-y-2.5" aria-label="Example weeks of stock cover by category">
            {cover.map((row, i) => {
                const tone = row.weeks <= 2 ? RED : row.weeks <= 4 ? ORANGE : GREEN;
                return (
                    <li key={row.name} className="flex items-center gap-2 text-[12.5px] text-slate-600">
                        <span className="w-[58px] shrink-0">{row.name}</span>
                        <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <motion.span
                                className="block h-full origin-left rounded-full" style={{ width: `${(row.weeks / 12) * 100}%`, background: tone }}
                                initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: show ? 1 : 0 }} transition={{ duration: 0.9, delay: 0.2 + i * 0.15, ease: EASE }}
                            />
                        </span>
                        <span className="w-[42px] text-right font-semibold tabular-nums" style={{ color: tone }}>{row.weeks} wks</span>
                    </li>
                );
            })}
        </ul>
    );
}

export default function InsightCharts() {
    const ref = useRef<HTMLUListElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.3 });
    const reduced = !!useReducedMotion();
    const show = seen || reduced;

    return (
        <ul ref={ref} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card title="Weekly sales" note="Units sold each week, with the trend"><WeeklySales show={show} reduced={reduced} /></Card>
            <Card title="Where sales come from" note="Share of units by channel"><Channels show={show} reduced={reduced} /></Card>
            <Card title="Gross to net revenue" note="What returns take off your sales"><Waterfall show={show} reduced={reduced} /></Card>
            <Card title="Weeks of stock cover" note="Short bars need a reorder soon"><Cover show={show} reduced={reduced} /></Card>
        </ul>
    );
}
