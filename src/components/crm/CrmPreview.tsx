import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Bell, CalendarCheck, MessageCircle, Phone } from 'lucide-react';

// A moving picture of the CRM for the top of the page: numbers count up, bars and the chart draw
// themselves, and new leads keep arriving in the list. Every name and figure is made up.

const tiles = [
    { label: 'Total leads', value: 1240, tone: '#2563EB', trend: 'M0 20 L10 16 L20 18 L30 11 L40 13 L52 4' },
    { label: 'Calls not done', value: 38, tone: '#EA580C', trend: 'M0 6 L10 9 L20 7 L30 14 L40 12 L52 18' },
    { label: 'Booked', value: 212, tone: '#0E7490', trend: 'M0 19 L10 17 L20 14 L30 15 L40 8 L52 5' },
    { label: 'Conversion', value: 17, suffix: '%', tone: '#7C3AED', trend: 'M0 17 L10 18 L20 12 L30 14 L40 8 L52 6' },
];

const sources = [
    { name: 'Website', share: 88, tone: '#2563EB' },
    { name: 'WhatsApp', share: 64, tone: '#16A34A' },
    { name: 'Ads', share: 51, tone: '#EA580C' },
    { name: 'Listings', share: 33, tone: '#7C3AED' },
];

// leads a week, for the chart
const week = [12, 18, 15, 24, 30, 27, 38];

const arrivals = [
    { source: 'WhatsApp', stage: 'Fresh', tone: '#16A34A' },
    { source: 'Website', stage: 'Fresh', tone: '#2563EB' },
    { source: 'Ads', stage: 'Follow-up', tone: '#EA580C' },
    { source: 'Listings', stage: 'Fresh', tone: '#7C3AED' },
    { source: 'Website', stage: 'Booked', tone: '#0E7490' },
    { source: 'WhatsApp', stage: 'Follow-up', tone: '#EA580C' },
];

function useCountUp(target: number, run: boolean, reduced: boolean) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (reduced || !run) return;
        let frame = 0;
        const start = performance.now();
        const step = (now: number) => {
            const t = Math.min((now - start) / 1400, 1);
            setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, run, reduced]);
    return reduced ? target : value;
}

function Tile({ tile, run, reduced, index }: { tile: (typeof tiles)[number]; run: boolean; reduced: boolean; index: number }) {
    const shown = useCountUp(tile.value, run, reduced);
    return (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5" style={{ borderLeft: `3px solid ${tile.tone}` }}>
            <p className="text-[10.5px] font-semibold text-slate-500">{tile.label}</p>
            <div className="flex items-end justify-between gap-1">
                <p className="text-[19px] font-bold tabular-nums leading-tight" style={{ color: tile.tone }}>{shown.toLocaleString('en-IN')}{tile.suffix}</p>
                <svg viewBox="0 0 52 24" className="mb-1 h-5 w-9 shrink-0" fill="none" aria-hidden="true">
                    <motion.path
                        d={tile.trend} stroke={tile.tone} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                        initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: run || reduced ? 1 : 0 }}
                        transition={{ duration: 1.1, delay: 0.3 + index * 0.12, ease: 'easeOut' }}
                    />
                </svg>
            </div>
        </div>
    );
}

// The chart's line and the area under it, scaled to a 220 x 80 box.
const points = week.map((v, i) => [10 + i * (200 / (week.length - 1)), 72 - (v / 40) * 62] as const);
const line = points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const area = `${line} L ${points[points.length - 1][0]} 78 L ${points[0][0]} 78 Z`;

export default function CrmPreview() {
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { amount: 0.3 });
    const reduced = !!useReducedMotion();
    const [ticks, setTicks] = useState(0);
    const run = seen || reduced;

    // a new lead arrives every few seconds while the picture is on screen
    useEffect(() => {
        if (!seen || reduced) return;
        const timer = window.setInterval(() => setTicks((t) => t + 1), 3200);
        return () => window.clearInterval(timer);
    }, [seen, reduced]);

    const visible = [0, 1, 2].map((i) => ({ id: ticks + 2 - i, ...arrivals[(ticks + 2 - i) % arrivals.length] }));

    return (
        <div ref={ref} role="img" aria-label="Example: a CRM dashboard with lead counts, leads by source, a weekly chart and new leads arriving" className="relative mx-auto w-full max-w-[580px]">
            {/* soft light behind the card */}
            <span aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(closest-side,rgba(37,99,235,0.18),transparent)]" />

            <div className="rounded-[26px] border-2 border-slate-200/80 bg-white p-4 shadow-[0_30px_70px_rgba(15,23,42,0.14)] sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                    <p className="flex items-center gap-2 text-[15px] font-bold text-slate-900">
                        Dashboard
                        <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10.5px] font-bold text-green-700">
                            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-70 motion-safe:animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500" /></span>
                            Live
                        </span>
                    </p>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">Example</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {tiles.map((tile, i) => <Tile key={tile.label} tile={tile} run={run} reduced={reduced} index={i} />)}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 p-3">
                        <p className="mb-2 text-[11.5px] font-semibold text-slate-600">Leads by source</p>
                        <div className="space-y-2">
                            {sources.map((source, i) => (
                                <div key={source.name} className="flex items-center gap-2 text-[11px] text-slate-600">
                                    <span className="w-[58px] shrink-0">{source.name}</span>
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                                        <motion.span
                                            className="block h-full origin-left rounded-full"
                                            style={{ width: `${source.share}%`, background: source.tone }}
                                            initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: run ? 1 : 0 }}
                                            transition={{ duration: 0.9, delay: 0.2 + i * 0.12, ease: [0.23, 1, 0.32, 1] }}
                                        />
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-100 p-3">
                        <p className="mb-1 text-[11.5px] font-semibold text-slate-600">Leads this week</p>
                        <svg viewBox="0 0 220 80" className="h-[88px] w-full" fill="none" aria-hidden="true">
                            <defs>
                                <linearGradient id="crm-area" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0" stopColor="#2563EB" stopOpacity="0.28" />
                                    <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            {[20, 40, 60].map((y) => <line key={y} x1="0" x2="220" y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="3 4" />)}
                            <motion.path d={area} fill="url(#crm-area)" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: run ? 1 : 0 }} transition={{ duration: 0.8, delay: 1 }} />
                            <motion.path
                                d={line} stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
                                initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: run ? 1 : 0 }} transition={{ duration: 1.5, delay: 0.3, ease: 'easeInOut' }}
                            />
                            <motion.g initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: run ? 1 : 0 }} transition={{ delay: 1.7 }}>
                                <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="4.5" fill="#fff" stroke="#EA580C" strokeWidth="2.6" />
                                {!reduced && (
                                    <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="4.5" fill="#EA580C">
                                        <animate attributeName="r" values="4.5;13" dur="1.8s" repeatCount="indefinite" />
                                        <animate attributeName="opacity" values="0.45;0" dur="1.8s" repeatCount="indefinite" />
                                    </circle>
                                )}
                            </motion.g>
                        </svg>
                    </div>
                </div>

                {/* new leads drop in at the top and the oldest slides away */}
                <ul className="relative mt-3 overflow-hidden rounded-xl border border-slate-100">
                    <AnimatePresence initial={false} mode="popLayout">
                        {visible.map((lead, row) => (
                            <motion.li
                                key={lead.id}
                                layout={!reduced}
                                initial={{ opacity: 0, y: reduced ? 0 : -26, backgroundColor: 'rgba(37,99,235,0.14)' }}
                                animate={{ opacity: 1, y: 0, backgroundColor: 'rgba(255,255,255,0)' }}
                                exit={{ opacity: 0, y: reduced ? 0 : 26 }}
                                transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1], backgroundColor: { duration: 1.8 } }}
                                className="flex items-center gap-3 border-b border-slate-100 px-3 py-2 text-[12px] last:border-b-0"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="block font-semibold text-slate-900">Lead {String.fromCharCode(65 + (lead.id % 26))}</span>
                                    <span className="block text-[11px] text-slate-500">{lead.source}</span>
                                </span>
                                {row === 0 && ticks > 0 && <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[9.5px] font-bold text-white">New</span>}
                                <span className="rounded-full px-2 py-0.5 text-[10.5px] font-bold" style={{ color: lead.tone, background: `${lead.tone}18` }}>{lead.stage}</span>
                                <span className="flex gap-1.5" aria-hidden="true">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-500 text-white"><MessageCircle size={14} /></span>
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1030] text-white"><Phone size={14} /></span>
                                </span>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                </ul>
            </div>

            {/* small notes that float beside the card */}
            <motion.div
                aria-hidden="true"
                className="absolute -top-6 left-[36%] hidden items-center gap-2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.14)] xl:flex"
                animate={reduced ? undefined : { y: [0, -9, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-600"><MessageCircle size={14} /></span>
                New lead from WhatsApp
            </motion.div>
            <motion.div
                aria-hidden="true"
                className="absolute right-full top-[58%] -mr-6 hidden items-center gap-2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.14)] min-[1500px]:flex"
                animate={reduced ? undefined : { y: [0, 9, 0] }} transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-600"><Bell size={14} /></span>
                Follow-up due at 4 pm
            </motion.div>
            <motion.div
                aria-hidden="true"
                className="absolute -bottom-6 right-24 hidden items-center gap-2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[12px] font-semibold text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.14)] xl:flex"
                animate={reduced ? undefined : { y: [0, -7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-teal-700"><CalendarCheck size={14} /></span>
                Booked
            </motion.div>
        </div>
    );
}
