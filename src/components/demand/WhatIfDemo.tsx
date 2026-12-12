import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, TriangleAlert } from 'lucide-react';

// A small "what if" playground. Move a slider and the example chart, the revenue and the stock
// warning follow. The model is deliberately simple and every figure is made up.

const base = [100, 104, 108, 112, 118, 124, 130, 128, 122, 118, 114, 110]; // pairs a week
const STOCK = 700;           // pairs on hand
const LEAD = 21;             // days until the next delivery
const PRICE = 1000;          // rupees a pair

const W = 520;
const H = 190;
const X = (i: number) => 14 + i * ((W - 28) / (base.length - 1));
const Y = (v: number) => H - 18 - (v / 190) * (H - 34);
const path = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'} ${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');

function simulate(price: number, promo: number, delay: number) {
    const mult = Math.max(0.2, (1 - 0.012 * price) * (1 + 0.003 * promo));
    const weekly = base.map((v) => v * mult);
    const units = weekly.reduce((a, b) => a + b, 0);
    const revenue = units * PRICE * (1 + price / 100);
    const baseUnits = base.reduce((a, b) => a + b, 0);
    const baseRevenue = baseUnits * PRICE;

    // the day the stock on hand is used up
    let sold = 0;
    let runOut: number | null = null;
    for (let day = 0; day < weekly.length * 7; day++) {
        sold += weekly[Math.floor(day / 7)] / 7;
        if (sold >= STOCK) { runOut = day + 1; break; }
    }
    const arrives = LEAD + delay;
    const short = runOut !== null && runOut < arrives ? arrives - runOut : 0;
    return { weekly, units, revenue, unitsChange: (units / baseUnits - 1) * 100, revenueChange: (revenue / baseRevenue - 1) * 100, runOut, arrives, short };
}

const lakh = (rupees: number) => `₹${(rupees / 100000).toFixed(1)}L`;
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(0)}%`;

function Slider({ label, value, min, max, step, unit, onChange, format }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (n: number) => void; format?: (n: number) => string }) {
    const id = useId();
    return (
        <div>
            <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-[14.5px] font-semibold text-slate-800">
                {label}
                <span className="tabular-nums text-blue-700">{format ? format(value) : value}{unit}</span>
            </label>
            <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-2 w-full cursor-pointer accent-blue-600" />
            <div className="mt-1 flex justify-between text-[12px] text-slate-500"><span>{format ? format(min) : min}{unit}</span><span>{format ? format(max) : max}{unit}</span></div>
        </div>
    );
}

export default function WhatIfDemo() {
    const reduced = !!useReducedMotion();
    const [price, setPrice] = useState(0);
    const [promo, setPromo] = useState(0);
    const [delay, setDelay] = useState(0);
    const result = simulate(price, promo, delay);
    const arriveWeek = Math.min(result.arrives / 7, base.length - 1);
    const runOutWeek = result.short > 0 && result.runOut !== null ? result.runOut / 7 : null;
    const trans = reduced ? { duration: 0 } : { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const };
    const touched = price !== 0 || promo !== 0 || delay !== 0;

    return (
        <div className="grid gap-6 rounded-[28px] border-2 border-blue-100 bg-white p-5 shadow-[0_24px_60px_rgba(15,23,42,0.08)] md:p-7 lg:grid-cols-[0.8fr_1.2fr] lg:gap-8">
            <div className="space-y-6">
                <p className="flex items-center justify-between text-[15px] font-bold text-slate-900">
                    What if…
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">Example</span>
                </p>
                <Slider label="Change the price" value={price} min={-30} max={30} step={5} unit="%" onChange={setPrice} format={(n) => (n > 0 ? `+${n}` : String(n))} />
                <Slider label="Run a promotion" value={promo} min={0} max={100} step={10} unit="%" onChange={setPromo} format={(n) => `${n}`} />
                <Slider label="Supplier is late by" value={delay} min={0} max={45} step={5} unit=" days" onChange={setDelay} />
                <button
                    type="button"
                    onClick={() => { setPrice(0); setPromo(0); setDelay(0); }}
                    disabled={!touched}
                    className="rounded-full border-2 border-slate-200 px-4 py-1.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                    Reset to baseline
                </button>
            </div>

            <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-slate-400" />Baseline demand</span>
                    <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 rounded bg-blue-600" />With your changes</span>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill="none" role="img" aria-label={`Example weekly demand over twelve weeks. With these changes demand is ${signed(result.unitsChange)} against the baseline.`}>
                    {[50, 100, 150].map((v) => <line key={v} x1="0" x2={W} y1={Y(v)} y2={Y(v)} stroke="#E2E8F0" strokeDasharray="3 4" />)}
                    <path d={path(base)} stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
                    <motion.path d={path(result.weekly)} stroke="#2563EB" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ d: path(result.weekly) }} transition={trans} />
                    {/* the next delivery */}
                    <motion.line y1="6" y2={H - 18} stroke="#16A34A" strokeWidth="2" strokeDasharray="3 4" initial={false} animate={{ x1: X(arriveWeek), x2: X(arriveWeek) }} transition={trans} />
                    <motion.text y="12" fontSize="11" fontWeight="600" fill="#15803D" textAnchor={arriveWeek > 9 ? 'end' : 'start'} initial={false} animate={{ x: X(arriveWeek) + (arriveWeek > 9 ? -6 : 6) }} transition={trans}>Delivery</motion.text>
                    {runOutWeek !== null && (
                        <motion.g initial={false} animate={{ x: X(runOutWeek) }} transition={trans}>
                            <line y1="6" y2={H - 18} stroke="#EA580C" strokeWidth="2" strokeDasharray="3 4" />
                            <circle cy={H - 18} r="5" fill="#EA580C" />
                            <text y={H - 4} fontSize="11" fontWeight="600" fill="#C2410C" textAnchor="middle">Stock ends</text>
                        </motion.g>
                    )}
                    {[0, 3, 6, 9, 11].map((i) => <text key={i} x={X(i)} y={H - 2} fontSize="10.5" fill="#94A3B8" textAnchor="middle" className={runOutWeek !== null && Math.abs(X(i) - X(runOutWeek)) < 40 ? 'opacity-0' : ''}>W{i + 1}</text>)}
                </svg>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-[12.5px] font-semibold text-slate-500">Pairs in 12 weeks</p>
                        <p className="text-[1.6rem] font-bold leading-tight tabular-nums text-slate-900">{Math.round(result.units).toLocaleString('en-IN')}</p>
                        <p className={`text-[13px] font-semibold ${result.unitsChange < -0.5 ? 'text-orange-600' : result.unitsChange > 0.5 ? 'text-green-600' : 'text-slate-500'}`}>{signed(result.unitsChange)} vs baseline</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-[12.5px] font-semibold text-slate-500">Revenue</p>
                        <p className="text-[1.6rem] font-bold leading-tight tabular-nums text-slate-900">{lakh(result.revenue)}</p>
                        <p className={`text-[13px] font-semibold ${result.revenueChange < -0.5 ? 'text-orange-600' : result.revenueChange > 0.5 ? 'text-green-600' : 'text-slate-500'}`}>{signed(result.revenueChange)} vs baseline</p>
                    </div>
                    <div className={`rounded-2xl p-4 ${result.short > 0 ? 'bg-orange-50' : 'bg-green-50'}`} aria-live="polite">
                        <p className="text-[12.5px] font-semibold text-slate-500">Stock</p>
                        {result.short > 0 ? (
                            <>
                                <p className="flex items-center gap-1.5 text-[1.15rem] font-bold leading-tight text-orange-700"><TriangleAlert size={18} aria-hidden="true" />Runs out</p>
                                <p className="mt-1 text-[13px] font-semibold text-orange-700">{result.short} days before the delivery</p>
                            </>
                        ) : (
                            <>
                                <p className="flex items-center gap-1.5 text-[1.15rem] font-bold leading-tight text-green-700"><CheckCircle2 size={18} aria-hidden="true" />Covered</p>
                                <p className="mt-1 text-[13px] font-semibold text-green-700">Lasts until the delivery</p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
