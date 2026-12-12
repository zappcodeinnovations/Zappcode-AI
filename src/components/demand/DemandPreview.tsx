import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Boxes, Check, LineChart, ListChecks, MessageSquareText, Search, ShoppingCart, SlidersHorizontal, TriangleAlert, type LucideIcon } from 'lucide-react';

// A working picture of the product for the top of the page. Every button in it can be clicked: the
// icons on the left switch between the forecast, the stock, "what if", the recommendations and
// "ask", the filters narrow the list, and a recommendation can be opened, marked done or snoozed.
// Left alone, it tours itself: it moves to the next view every 15 seconds, and stops while the
// pointer is over it. Everything shown is made up.

type Level = 'Urgent' | 'High' | 'Medium' | 'Low';
type Item = { level: Level; title: string; due: string; depot: 1 | 2; detail: string };
type Row = Item & { id: number };

const tone: Record<Level, string> = { Urgent: '#EF4444', High: '#F59E0B', Medium: '#6366F1', Low: '#94A3B8' };
const levels: Level[] = ['Urgent', 'High', 'Medium', 'Low'];

const pool: Item[] = [
 { level: 'Urgent', title: 'Reorder 400 pairs of Style A', due: 'in 12 days', depot: 1, detail: 'Style A sells about 34 pairs a day and Depot 1 holds 410. The factory takes 14 days, so order now to avoid a gap.' },
 { level: 'High', title: 'Move 120 pairs from Depot 1 to Depot 2', due: 'this week', depot: 2, detail: 'Depot 2 sells this style twice as fast as Depot 1, which is carrying six weeks of cover.' },
 { level: 'High', title: 'Style C returns are rising, check the size chart', due: 'this week', depot: 1, detail: 'Returns of Style C went from 9% to 17% in a month, and most mention that the fit runs small.' },
 { level: 'Medium', title: 'Hold the next order of Style D, six weeks of cover', due: 'in 3 weeks', depot: 2, detail: 'Demand for Style D is flat, so the next order can wait without any risk of a stock-out.' },
 { level: 'High', title: 'Style F is selling below its forecast', due: 'this week', depot: 1, detail: 'Style F has sold 30% under forecast for three weeks. Check the price or plan a promotion.' },
 { level: 'Medium', title: 'Clear 300 pairs of Style H with no sales in 90 days', due: 'this month', depot: 2, detail: 'These pairs have not sold in 90 days and tie up cash. A markdown or a bundle could clear them.' },
 { level: 'Low', title: 'Supplier 2 deliveries now take 5 days longer', due: 'this month', depot: 1, detail: 'The last four deliveries from Supplier 2 were late. Update the lead time so orders go out earlier.' },
];

const seedDone: Row[] = [
 { id: -1, level: 'High', title: 'Reorder 250 pairs of Style B', due: 'done', depot: 1, detail: 'Order placed and confirmed by the factory.' },
 { id: -2, level: 'Medium', title: 'Move 80 pairs to Depot 2', due: 'done', depot: 2, detail: 'Transfer received at Depot 2.' },
];
const seedSnoozed: Row[] = [
 { id: -3, level: 'Low', title: 'Review the size chart of Style J', due: 'next week', depot: 1, detail: 'Snoozed until next week.' },
];

const views: { name: string; short: string; icon: LucideIcon }[] = [
 { name: 'Forecast', short: 'Forecast', icon: LineChart },
 { name: 'Stock', short: 'Stock', icon: Boxes },
 { name: 'What if', short: 'What if', icon: SlidersHorizontal },
 { name: 'Recommendations', short: 'Actions', icon: ListChecks },
 { name: 'Ask', short: 'Ask', icon: MessageSquareText },
];
const START = 3; // the tour starts on the recommendations
const TOUR = 15000; // milliseconds spent on each view when left alone

const BODY = 'h-[var(--dp-h,404px)] overflow-hidden';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600';

/* ---------- forecast ---------- */

const W = 300;
const H = 120;
const sold = [30, 34, 32, 38, 42, 40, 46, 50];
const ahead = [50, 55, 52, 60, 66, 71, 76, 74, 82, 88, 85, 92];
const X = (i: number, total: number) => 6 + i * ((W - 12) / (total - 1));
const Y = (v: number) => H - 8 - (v / 110) * (H - 16);

const movers = [
 { name: 'Style A', pairs: 640, change: '+18%', up: true },
 { name: 'Style G', pairs: 410, change: '+11%', up: true },
 { name: 'Style C', pairs: 280, change: '−9%', up: false },
];

function ForecastView({ run, reduced }: { run: boolean; reduced: boolean }) {
 const [weeks, setWeeks] = useState(6);
 const future = ahead.slice(0, weeks + 1);
 const total = sold.length + weeks;
 const soldPath = sold.map((v, i) => `${i ? 'L' : 'M'} ${X(i, total).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
 const aheadPath = future.map((v, i) => `${i ? 'L' : 'M'} ${X(sold.length - 1 + i, total).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
 const hi = future.map((v, i) => `${X(sold.length - 1 + i, total).toFixed(1)} ${Y(v * (1 + 0.04 * i)).toFixed(1)}`);
 const lo = future.map((v, i) => `${X(sold.length - 1 + i, total).toFixed(1)} ${Y(v * (1 - 0.05 * i)).toFixed(1)}`).reverse();
 const endX = X(total - 1, total);
 const endY = Y(future[future.length - 1]);
 const units = weeks === 6 ? '4,820' : '9,640';

 return (
 <div className={`${BODY} flex flex-col p-3.5`}>
 <div className="grid grid-cols-3 gap-2.5">
 {[
 { label: weeks === 6 ? 'Next 6 weeks' : 'Next 12 weeks', value: units, unit: 'pairs', tone: '#2563EB' },
 { label: 'Weeks of cover', value: '6', unit: 'wks', tone: '#0E7490' },
 { label: 'At stock-out risk', value: '12', unit: 'items', tone: '#EA580C' },
 ].map((tile) => (
 <div key={tile.label} className="border-2 border-slate-200 p-2.5" style={{ borderLeft: `7px solid ${tile.tone}` }}>
 <p className="text-[10.5px] font-bold text-slate-600">{tile.label}</p>
 <p className="text-[21px] font-extrabold leading-tight tabular-nums text-black">{tile.value}<span className="ml-1 text-[11px] font-bold text-slate-600">{tile.unit}</span></p>
 </div>
 ))}
 </div>
 <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
 <span className="text-[12.5px] font-bold text-slate-800">Weekly demand</span>
 <span className="flex items-center gap-1" role="group" aria-label="Forecast horizon">
 {[6, 12].map((option) => (
 <button key={option} type="button" onClick={() => setWeeks(option)} aria-pressed={weeks === option} className={`border-2 px-2.5 py-0.5 font-bold ${focus} ${weeks === option ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-500 hover:border-slate-200'}`}>{option} weeks</button>
 ))}
 </span>
 </div>
 <div className="relative mt-1 min-h-[136px] flex-1"><svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
 
 {[30, 60, 90].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="3 4" />)}
 <motion.path key={`band-${weeks}`} d={`M ${hi.join(' L ')} L ${lo.join(' L ')} Z`} fill="none" stroke="#2563EB" strokeWidth="1" strokeDasharray="3 2" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: run ? 1 : 0 }} transition={{ duration: 0.8, delay: 1 }} />
 <motion.path d={soldPath} stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: run ? 1 : 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
 <motion.path key={`ahead-${weeks}`} d={aheadPath} stroke="#2563EB" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: run ? 1 : 0 }} transition={{ duration: 1, delay: 0.8, ease: 'easeInOut' }} />
  </svg>
                <motion.span aria-hidden="true" key={`dot-${weeks}`} className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 border-[3px] border-blue-600" style={{ left: `${(endX / W) * 100}%`, top: `${(endY / H) * 100}%` }} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: run ? 1 : 0 }} transition={{ delay: 1.6 }} />
            </div>
 <p className="flex items-center gap-4 text-[11px] font-medium text-slate-500">
 <span className="flex items-center gap-1.5"><span className="h-1 w-4 border-t-[3px] border-slate-200" />Sold</span>
 <span className="flex items-center gap-1.5"><span className="h-1 w-4 border-t-[4px] border-blue-600" />Forecast</span>
 <span className="flex items-center gap-1.5"><span className="h-2.5 w-4 border-2 border-dashed border-blue-600" />Likely range</span>
 </p>
 <div className="mt-2.5 border-t border-slate-100 pt-2">
 <p className="mb-1 text-[10.5px] font-bold text-slate-500">Biggest movers</p>
 <ul className="space-y-1">
 {movers.map((m, i) => (
 <li key={m.name} className="flex items-center gap-2.5 text-[11.5px]">
 <span className="w-[54px] shrink-0 font-bold text-slate-800">{m.name}</span>
 <span className="h-2.5 flex-1 overflow-hidden ">
 <motion.span className="block h-full origin-left " style={{ width: `${(m.pairs / 700) * 100}%`, border: `2px solid ${m.up ? '#2563EB' : '#64748B'}` }} initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: run ? 1 : 0 }} transition={{ duration: 0.8, delay: 0.4 + i * 0.12, ease: [0.23, 1, 0.32, 1] }} />
 </span>
 <span className="w-[56px] text-right tabular-nums text-slate-600">{m.pairs} pairs</span>
 <span className={`w-[46px] border-2 px-1 text-center text-[10.5px] font-bold ${m.up ? 'border-green-600 text-green-700' : 'border-red-500 text-red-600'}`}>{m.change}</span>
 </li>
 ))}
 </ul>
 </div>
 </div>
 );
}

/* ---------- stock ---------- */

const cover = [
 { name: 'Boots', weeks: 11, note: 'Plenty of cover. No order needed yet.' },
 { name: 'Bags', weeks: 9, note: 'Comfortable. Review again next month.' },
 { name: 'Loafers', weeks: 7, note: 'Healthy. Review again in three weeks.' },
 { name: 'Sandals', weeks: 4, note: 'Getting short. Plan an order within two weeks.' },
 { name: 'Sneakers', weeks: 2, note: 'Two weeks left. Reorder 300 pairs this week.' },
];

function StockView({ run, reduced, auto }: { run: boolean; reduced: boolean; auto: boolean }) {
 const [picked, setPicked] = useState<number | null>(null);
 const [drafted, setDrafted] = useState(false);
 const shown = picked ?? (auto ? 4 : null);

 return (
 <div className={`${BODY} flex flex-col p-3.5`}>
 <div className="grid grid-cols-3 gap-2.5">
 {[
 { label: 'Pairs in stock', value: '12,480', tone: '#2563EB' },
 { label: 'Not sold in 90 days', value: '640', tone: '#7C3AED' },
 { label: 'Orders due', value: '3', tone: '#EA580C' },
 ].map((tile) => (
 <div key={tile.label} className="border-2 border-slate-200 p-2.5" style={{ borderLeft: `7px solid ${tile.tone}` }}>
 <p className="text-[10.5px] font-bold text-slate-600">{tile.label}</p>
 <p className="text-[21px] font-extrabold leading-tight tabular-nums text-black">{tile.value}</p>
 </div>
 ))}
 </div>
 <p className="mb-1.5 mt-3 text-[12.5px] font-bold text-slate-800">Weeks of stock cover, by category</p>
 <ul className="flex flex-1 flex-col justify-around">
 {cover.map((row, i) => {
 const colour = row.weeks <= 2 ? '#DC2626' : row.weeks <= 4 ? '#EA580C' : '#16A34A';
 return (
 <li key={row.name}>
 <button type="button" onClick={() => setPicked(i)} aria-pressed={shown === i} className={`flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-[12px] text-slate-600 ${focus} ${shown === i ? ' ' : ''}`}>
 <span className="w-[58px] shrink-0 font-bold text-slate-800">{row.name}</span>
 <span className="h-4 flex-1 overflow-hidden ">
 <motion.span className="block h-full origin-left " style={{ width: `${(row.weeks / 12) * 100}%`, border: `2px solid ${colour}` }} initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: run ? 1 : 0 }} transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.23, 1, 0.32, 1] }} />
 </span>
 <span className="w-[46px] text-right font-extrabold tabular-nums" style={{ color: colour }}>{row.weeks} wks</span>
 </button>
 </li>
 );
 })}
 </ul>
 <div className="mt-2.5 flex min-h-[54px] items-center justify-between gap-3 border-2 border-slate-200 p-2.5" aria-live="polite">
 <AnimatePresence mode="wait" initial={false}>
 {shown !== null ? (
 <motion.p key={shown} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="text-[12px] leading-snug text-slate-700">
 <span className="font-extrabold text-slate-900">{cover[shown].name}: </span>{cover[shown].note}
 </motion.p>
 ) : (
 <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-[12px] text-slate-500">Select a category to see what to do.</motion.p>
 )}
 </AnimatePresence>
 {shown !== null && cover[shown].weeks <= 4 && (
 <button type="button" onClick={() => setDrafted((d) => !d)} aria-pressed={drafted} className={`shrink-0 border-2 px-3 py-1 text-[11px] font-bold ${focus} ${drafted ? 'border-green-600 bg-green-600 text-white' : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'}`}>
 {drafted ? 'Order drafted' : 'Draft order'}
 </button>
 )}
 </div>
 </div>
 );
}

/* ---------- what if ---------- */

const levers = [
 { key: 'price', label: 'Price −10%', demand: 0.12, revenue: 0.08 },
 { key: 'promo', label: 'Promotion +20%', demand: 0.2, revenue: 0.16 },
 { key: 'late', label: 'Supplier 15 days late', demand: 0, revenue: 0, late: 15 },
] as const;

function WhatIfView({ auto }: { auto: boolean }) {
 const [on, setOn] = useState<Record<string, boolean>>({ price: true });
 const [stepped, setStepped] = useState(0);

 // while it tours itself, the levers switch on one after another
 useEffect(() => {
 if (!auto) return;
 const timers = [2400, 6400].map((ms, i) => window.setTimeout(() => { setOn((state) => ({ ...state, [levers[i + 1].key]: true })); setStepped(i + 1); }, ms));
 return () => timers.forEach(window.clearTimeout);
 }, [auto]);

 const demand = levers.reduce((sum, lever) => sum + (on[lever.key] ? lever.demand : 0), 0);
 const revenue = levers.reduce((sum, lever) => sum + (on[lever.key] ? lever.revenue : 0), 0);
 const late = on.late ? 15 : 0;
 const runsOut = Math.round(43 / (1 + demand));
 const short = Math.max(0, 21 + late - runsOut);
 const pct = (n: number) => (n > 0 ? `+${Math.round(n * 100)}% against today` : 'Today\'s plan');
    const pairs = Math.round(4820 * (1 + demand)).toLocaleString('en-IN');
    const lakh = (38.4 * (1 + revenue)).toFixed(1);

 // two lines over 12 weeks: today's plan and the plan with the changes switched on
 const point = (i: number, grow: number) => `${(6 + i * 40).toFixed(1)} ${(78 - (20 + i * 4.2) * (1 + grow) * 0.7).toFixed(1)}`;
 const line = (grow: number) => Array.from({ length: 12 }, (_, i) => `${i ? 'L' : 'M'} ${point(i, grow)}`).join(' ');
 const deliveryX = 6 + Math.min(11, (21 + late) / 7) * 40;

 return (
 <div className={`${BODY} flex flex-col p-3.5`}>
 <p className="mb-2 text-[12.5px] font-bold text-slate-800">Switch a change on to see what it does</p>
 <div className="flex flex-wrap gap-2" role="group" aria-label="Changes to try">
 {levers.map((lever) => (
 <button key={lever.key} type="button" aria-pressed={!!on[lever.key]} onClick={() => setOn((state) => ({ ...state, [lever.key]: !state[lever.key] }))} className={`flex items-center gap-1.5 border-2 px-3.5 py-1.5 text-[12px] font-bold transition-colors ${focus} ${on[lever.key] ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-300 text-slate-600 hover:border-slate-200'}`}>
 {on[lever.key] && <Check size={13} strokeWidth={3} className="text-blue-600" aria-hidden="true" />}{lever.label}
 </button>
 ))}
 </div>
 <div className="mt-3 grid grid-cols-2 gap-2.5">
 <div className="border-2 border-slate-200 p-3" style={{ borderLeft: '7px solid #2563EB' }}>
 <p className="text-[11px] font-bold text-slate-600">Demand, next 6 weeks</p>
 <p className="text-[26px] font-extrabold leading-tight tabular-nums text-black">{pairs}<span className="ml-1.5 text-[12px] font-bold text-slate-600">pairs</span></p>
                    <p className="text-[11px] font-bold text-blue-700">{pct(demand)}</p>
 <span className="mt-1.5 block h-3 border-2 border-slate-300"><span className="block h-full border-2 border-blue-600 transition-[width] duration-500" style={{ width: `${Math.min(100, 8 + demand * 160)}%` }} /></span>
 </div>
 <div className="border-2 border-slate-200 p-3" style={{ borderLeft: '7px solid #16A34A' }}>
 <p className="text-[11px] font-bold text-slate-600">Revenue, next 6 weeks</p>
 <p className="text-[26px] font-extrabold leading-tight tabular-nums text-black">₹{lakh}<span className="ml-1 text-[12px] font-bold text-slate-600">lakh</span></p>
                    <p className="text-[11px] font-bold text-green-700">{pct(revenue)}</p>
 <span className="mt-1.5 block h-3 border-2 border-slate-300"><span className="block h-full border-2 border-green-600 transition-[width] duration-500" style={{ width: `${Math.min(100, 8 + revenue * 260)}%` }} /></span>
 </div>
 </div>
 <div className={`mt-2.5 flex items-center gap-2 border-2 p-2.5 text-[12.5px] font-bold transition-colors duration-500 ${short > 0 ? 'border-orange-600' : 'border-green-600'} text-black`} aria-live="polite">
 {short > 0 ? <TriangleAlert size={17} className="text-black" aria-hidden="true" /> : <Check size={17} strokeWidth={3} className="text-black" aria-hidden="true" />}
 {short > 0 ? `Stock runs out ${short} days before the delivery` : 'Stock lasts until the next delivery'}
 </div>
 <div className="mt-2.5 flex flex-1 flex-col border-2 border-slate-100 p-2">
 <div className="relative min-h-[84px] flex-1"><svg viewBox="0 0 452 84" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
 {[24, 48].map((y) => <line key={y} x1="0" x2="452" y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="3 4" />)}
 <motion.path d={line(0)} stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
 <motion.path animate={{ d: line(demand) }} initial={false} transition={{ duration: 0.5, ease: 'easeOut' }} stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
 <motion.line animate={{ x1: deliveryX, x2: deliveryX }} initial={false} transition={{ duration: 0.5, ease: 'easeOut' }} y1="4" y2="80" stroke={short > 0 ? '#EA580C' : '#16A34A'} strokeWidth="1.4" strokeDasharray="3 3" />
 </svg></div>
 <p className="flex items-center gap-4 px-1 text-[10.5px] font-medium text-slate-500">
 <span className="flex items-center gap-1.5"><span className="h-1 w-4 border-t-[3px] border-slate-500" />Today's plan</span>
 <span className="flex items-center gap-1.5"><span className="h-1 w-4 border-t-[4px] border-blue-600" />With your changes</span>
 <span className="ml-auto text-slate-400">{stepped > 0 ? 'Try the other switches too.' : 'Example figures.'}</span>
 </p>
 </div>
 </div>
 );
}

/* ---------- ask ---------- */

const questions = [
 { q: 'Which styles may run out?', a: 'Three styles may run out within four weeks: Style A in 12 days, Style G in three weeks and Style K in four.' },
 { q: 'Which styles come back most?', a: 'Style C and Style M have the highest return rates, and most returns mention the size.' },
 { q: 'What will we sell next month?', a: 'About 4,820 pairs in the next 30 days, most likely between 4,500 and 5,200.' },
];

function AskView({ auto, reduced }: { auto: boolean; reduced: boolean }) {
 const [asked, setAsked] = useState(0);

 // while it tours itself, it asks the questions one after another
 useEffect(() => {
 if (!auto) return;
 const timers = [6000, 11500].map((ms, i) => window.setTimeout(() => setAsked(i + 1), ms));
 return () => timers.forEach(window.clearTimeout);
 }, [auto]);

 return (
 <div className={`${BODY} flex flex-col p-3`}>
 <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label="Questions to ask">
 {questions.map((item, i) => (
 <button key={item.q} type="button" onClick={() => setAsked(i)} aria-pressed={asked === i} className={` border-2 px-3 py-1.5 text-[11.5px] font-bold transition-colors ${focus} ${asked === i ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 text-slate-600 hover:border-slate-200'}`}>{item.q}</button>
 ))}
 </div>
 <div className="flex-1 space-y-2 overflow-hidden border-2 border-slate-300 p-3.5" aria-live="polite">
 <AnimatePresence mode="wait" initial={false}>
 <motion.div key={asked} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="space-y-2">
 <p className="ml-auto w-fit max-w-[85%] border-2 border-blue-600 bg-blue-600 px-3.5 py-2 text-[13px] font-semibold text-white">{questions[asked].q}</p>
 <div className="relative max-w-[92%] border-2 border-slate-200 px-3.5 py-2.5 text-[13px] leading-snug text-slate-800">
 {!reduced && (
 <motion.span aria-hidden="true" className="absolute inset-0 flex items-center gap-1 px-3" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.9, duration: 0.2 }} style={{ pointerEvents: 'none' }}>
 {[0, 1, 2].map((dot) => <motion.span key={dot} className="h-1.5 w-1.5 " animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: dot * 0.12 }} />)}
 </motion.span>
 )}
 <motion.span initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : 0.9 }}>{questions[asked].a}</motion.span>
 </div>
 </motion.div>
 </AnimatePresence>
 </div>
 <p className="mt-2 flex items-center gap-1.5 border-2 border-slate-300 px-3 py-2 text-[12px] text-slate-500"><Search size={13} className="text-black" aria-hidden="true" /> Ask about your sales, stock or returns</p>
 </div>
 );
}

/* ---------- recommendations ---------- */

type Status = 'needs' | 'done' | 'snoozed';
const statusNames: Record<Status, string> = { needs: 'Needs action', done: 'Done', snoozed: 'Snoozed' };

function Recommendations({ run, reduced, auto, paused }: { run: boolean; reduced: boolean; auto: boolean; paused: boolean }) {
 const [feed, setFeed] = useState(() => ({ n: 6, list: pool.slice(0, 6).map((item, i): Row => ({ ...item, id: 5 - i })).reverse() }));
 const [done, setDone] = useState<Row[]>(seedDone);
 const [snoozed, setSnoozed] = useState<Row[]>(seedSnoozed);
 const [status, setStatus] = useState<Status>('needs');
 const [level, setLevel] = useState<Level | null>(null);
 const [depot, setDepot] = useState<1 | 2 | null>(null);
 const [open, setOpen] = useState<number | null>(null);
 const [fresh, setFresh] = useState(0);

 // a new recommendation arrives every few seconds
 useEffect(() => {
 if (!run || reduced || paused) return;
 const timer = window.setInterval(() => setFeed((f) => ({ n: f.n + 1, list: [{ ...pool[f.n % pool.length], id: f.n }, ...f.list].slice(0, 8) })), 3400);
 return () => window.clearInterval(timer);
 }, [run, reduced, paused]);

 // while it tours itself, it opens the top recommendation after a few seconds
 useEffect(() => {
 if (!auto) return;
 const timer = window.setTimeout(() => setOpen(feed.list[0]?.id ?? null), 5200);
 return () => window.clearTimeout(timer);
 // only when the tour arrives here, not each time a recommendation comes in
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [auto]);

 const source = status === 'needs' ? feed.list : status === 'done' ? done : snoozed;
 const shown = source.filter((row) => (level === null || row.level === level) && (depot === null || row.depot === depot));
 const num = (n: number) => (n > 0 ? n : '');
    const countOf = (l: Level) => feed.list.filter((row) => row.level === l).length;
 const move = (row: Row, to: 'done' | 'snoozed') => {
 setFeed((f) => ({ ...f, list: f.list.filter((r) => r.id !== row.id) }));
 (to === 'done' ? setDone : setSnoozed)((list) => [{ ...row, due: to === 'done' ? 'done' : 'next week' }, ...list]);
 setOpen(null);
 setFresh((n) => n + 1);
 };

 return (
 <div className={`${BODY} flex`}>
 {/* filters */}
 <div className="hidden w-[158px] shrink-0 overflow-y-auto border-r-2 border-slate-300 p-3 text-[12px] sm:block">
 <p className="mb-1.5 text-[10.5px] font-semibold text-slate-400">Status</p>
 {(Object.keys(statusNames) as Status[]).map((key) => (
 <button key={key} type="button" onClick={() => { setStatus(key); setOpen(null); }} aria-pressed={status === key} className={`mb-0.5 flex w-full justify-between px-2 py-1 text-left ${focus} ${status === key ? 'bg-blue-50 font-semibold text-blue-800' : 'text-slate-600 '}`}>
 {statusNames[key]}<span className="tabular-nums text-slate-500">{num(key === 'needs' ? feed.list.length : key === 'done' ? done.length : snoozed.length)}</span>
 </button>
 ))}

 <p className="mb-1.5 mt-4 text-[10.5px] font-semibold text-slate-400">Priority</p>
 <div className="mb-2.5 flex h-2.5 gap-0.5 overflow-hidden " aria-hidden="true">
 {levels.map((l, i) => (
 <motion.span key={l} className="block h-full origin-left " style={{ flex: Math.max(countOf(l), 0.2), border: `2px solid ${tone[l]}`, opacity: level === null || level === l ? 1 : 0.25 }} initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: run ? 1 : 0 }} transition={{ duration: 0.6, delay: 0.1 + i * 0.1, ease: [0.23, 1, 0.32, 1] }} />
 ))}
 </div>
 {levels.map((l) => (
 <button key={l} type="button" onClick={() => setLevel(level === l ? null : l)} aria-pressed={level === l} className={`mb-0.5 flex w-full items-center gap-2 px-2 py-0.5 text-left ${focus} ${level === l ? 'bg-blue-50 font-semibold text-blue-800' : 'text-slate-600 '}`}>
 <span className="h-2.5 w-2.5 shrink-0" style={{ border: `2px solid ${tone[l]}` }} />{l}
 <span className="ml-auto tabular-nums text-slate-500">{num(countOf(l))}</span>
 </button>
 ))}

 <p className="mb-1.5 mt-4 text-[10.5px] font-semibold text-slate-400">Depot</p>
 {([1, 2] as const).map((d) => (
 <button key={d} type="button" onClick={() => setDepot(depot === d ? null : d)} aria-pressed={depot === d} className={`flex w-full justify-between px-2 py-0.5 text-left font-mono text-[11px] ${focus} ${depot === d ? 'bg-blue-50 font-semibold text-blue-800' : 'text-slate-700 '}`}>
 Depot {d}<span className="tabular-nums text-slate-500">{num(feed.list.filter((row) => row.depot === d).length)}</span>
 </button>
 ))}
 {(level !== null || depot !== null) && (
 <button type="button" onClick={() => { setLevel(null); setDepot(null); }} className={`mt-3 text-[11px] font-semibold text-blue-700 underline-offset-2 hover:underline ${focus}`}>Clear filters</button>
 )}
 </div>

 {/* list */}
 <div className="flex min-w-0 flex-1 flex-col">
 <div className="flex items-center justify-between border-b-2 border-slate-300 px-3.5 py-2 text-[12px]">
 <span className="font-extrabold text-slate-900">{statusNames[status]} <span className="ml-1 font-normal text-slate-500">{num(shown.length)}</span></span>
 <span className="hidden text-[10px] text-slate-500 md:block">Select a row to open it</span>
 </div>
 <ul className="relative flex-1 overflow-y-auto" key={`${status}-${level}-${depot}-${fresh}`}>
 <AnimatePresence initial={false} mode="popLayout">
 {shown.map((row, index) => (
 <motion.li
 key={row.id}
 layout={!reduced}
 initial={{ opacity: 0, y: reduced ? 0 : -24 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: reduced ? 0 : 24 }}
 transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
 className="border-b border-slate-100 last:border-b-0"
 >
 <button type="button" onClick={() => setOpen(open === row.id ? null : row.id)} aria-expanded={open === row.id} className={`flex w-full items-center gap-2.5 px-3.5 py-[11px] text-left text-[12.5px] ${focus}`}>
 <span className="h-3.5 w-3.5 shrink-0" style={{ border: `2px solid ${tone[row.level]}` }} aria-hidden="true" />
 <span className="w-[50px] shrink-0 text-[11.5px] font-bold" style={{ color: tone[row.level] }}>{row.level}</span>
 <span className="min-w-0 flex-1 truncate font-semibold text-slate-900">{row.title}</span>
 {status === 'needs' && index === 0 && row.id >= 6 && <span className="shrink-0 border-2 border-blue-600 bg-blue-600 px-1.5 text-[9.5px] font-bold text-white">New</span>}
 <span className="hidden shrink-0 px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-600 md:block">{row.due}</span>
 </button>
 <AnimatePresence initial={false}>
 {open === row.id && (
 <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
 <div className="mx-3 mb-2.5 p-2.5">
 <p className="text-[11.5px] leading-snug text-slate-600">{row.detail}</p>
 {status === 'needs' && (
 <div className="mt-2 flex gap-2">
 <button type="button" onClick={() => move(row, 'done')} className={`border-2 border-blue-600 bg-blue-600 px-3 py-0.5 text-[11px] font-bold text-white hover:bg-blue-700 ${focus}`}>Mark done</button>
 <button type="button" onClick={() => move(row, 'snoozed')} className={`border-2 border-slate-300 px-3 py-0.5 text-[11px] font-bold text-slate-600 hover:border-blue-400 ${focus}`}>Snooze</button>
 </div>
 )}
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 </motion.li>
 ))}
 </AnimatePresence>
 {shown.length === 0 && <li className="px-3 py-8 text-center text-[12px] text-slate-500">Nothing here with these filters.</li>}
 </ul>
 </div>
 </div>
 );
}

/* ---------- the window ---------- */

export default function DemandPreview({ wide = false }: { wide?: boolean }) {
 const ref = useRef<HTMLDivElement>(null);
 const seen = useInView(ref, { amount: 0.3 });
 const reduced = !!useReducedMotion();
 const [view, setView] = useState(START);
 const [paused, setPaused] = useState(false);
 const [round, setRound] = useState(0); // restarts the 15 second count whenever the view changes or the pointer leaves
 const run = seen || reduced;
 const touring = seen && !reduced && !paused;

 // left alone, move to the next view every 15 seconds
 useEffect(() => {
 if (!touring) return;
 const timer = window.setTimeout(() => { setView((v) => (v + 1) % views.length); setRound((r) => r + 1); }, TOUR);
 return () => window.clearTimeout(timer);
 }, [touring, round]);

 const go = (index: number) => { setView(index); setRound((r) => r + 1); };
 const resume = () => { setPaused(false); setRound((r) => r + 1); };

 let body: ReactNode;
 if (view === 0) body = <ForecastView key="f" run={run} reduced={reduced} />;
 else if (view === 1) body = <StockView key={`s${round}`} run={run} reduced={reduced} auto={touring} />;
 else if (view === 2) body = <WhatIfView key={`w${round}`} auto={touring} />;
 else if (view === 3) body = <Recommendations key="r" run={run} reduced={reduced} auto={touring} paused={paused} />;
 else body = <AskView key={`a${round}`} auto={touring} reduced={reduced} />;

 return (
 <div
 ref={ref}
 role="region"
 aria-label="Example product preview. It moves through its views by itself, and every button works."
 className={`relative mx-auto w-full min-w-0 font-robo ${wide ? '' : 'max-w-[640px]'}`}
 onPointerEnter={() => setPaused(true)}
 onPointerLeave={resume}
 onFocusCapture={() => setPaused(true)}
 onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resume(); }}
 >
  <div className="flex overflow-hidden border-2 border-slate-200 bg-white text-slate-900">
 {/* icon rail */}
 <div className="flex w-[62px] shrink-0 flex-col items-center gap-1.5 border-r-2 border-slate-200 py-3">
 <span className="mb-2 flex h-9 w-9 items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 text-[14px] font-extrabold text-white shadow-[0_6px_14px_rgba(37,99,235,0.35)]" aria-hidden="true">Z</span>
 {views.map(({ name, short, icon: Icon }, i) => (
 <button key={name} type="button" onClick={() => go(i)} aria-label={name} aria-pressed={view === i} title={name} className={`flex w-[52px] flex-col items-center gap-0.5 border-2 py-1.5 transition-colors ${focus} ${view === i ? 'border-blue-600 bg-blue-600 text-white shadow-[0_6px_14px_rgba(37,99,235,0.35)]' : 'border-transparent text-slate-800 hover:border-slate-300'}`}>
 <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
 <span className="text-[9.5px] font-bold leading-none" aria-hidden="true">{short}</span>
 </button>
 ))}
 </div>

 <div className="min-w-0 flex-1">
 {/* top bar */}
 <div className="relative flex items-center justify-between gap-3 border-b-2 border-slate-200 px-3.5 py-2.5">
 <span className="flex items-center gap-2 text-[14px] font-extrabold text-slate-900">
 {views[view].name}
 <span className="flex items-center gap-1 border-2 border-green-600 px-2 text-[10.5px] font-bold text-green-700">
 <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full opacity-70 motion-safe:animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 " /></span>
 Live
 </span>
 </span>
 <span className="flex items-center gap-2"><span className="hidden text-[11px] font-semibold text-slate-500 sm:inline">Footwear · All depots</span><span className="border-2 border-slate-300 px-2 text-[10.5px] font-bold text-slate-600">Example</span></span>
 {/* the 15 second count to the next view */}
 {touring && <motion.span key={round} aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-[3px] origin-left border-t-[3px] border-blue-600" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: TOUR / 1000, ease: 'linear' }} />}
 </div>

 <AnimatePresence mode="wait" initial={false}>
 <motion.div key={view} initial={{ opacity: 0, x: reduced ? 0 : 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
 {body}
 </motion.div>
 </AnimatePresence>
 </div>
 </div>

 {!wide && <motion.div
 aria-hidden="true"
 className="absolute -top-6 left-[34%] hidden items-center gap-2 whitespace-nowrap border-2 border-slate-200 bg-white px-3 py-2 text-[12px] font-bold text-black xl:flex"
 animate={reduced ? undefined : { y: [0, -9, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
 >
 <AlertTriangle size={16} strokeWidth={2.4} className="text-black" />
 Stock-out risk in 12 days
 </motion.div>}
 {!wide && <motion.div
 aria-hidden="true"
 className="absolute -bottom-6 right-24 hidden items-center gap-2 whitespace-nowrap border-2 border-slate-200 bg-white px-3 py-2 text-[12px] font-bold text-black xl:flex"
 animate={reduced ? undefined : { y: [0, -7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
 >
 <ShoppingCart size={16} strokeWidth={2.4} className="text-black" />
 Reorder by week 3
 </motion.div>}
 </div>
 );
}

/* ---------- the banner ---------- */

// The same window, made to fill the whole banner, corner to corner. The screen's height sets how much
// the text is enlarged, and the window's body is given exactly the height that is left over, so the
// frame touches the top, bottom, left and right of the banner.
const NAV = 68;   // height of the navigation bar above the banner
const frame = 55; // the top bar and the border of the window, before enlarging
const fitToScreen = () => {
    if (typeof window === 'undefined' || window.innerWidth < 768) return { zoom: 1, body: 404 };
    const room = window.innerHeight - NAV;
    const zoom = Math.max(1, Math.min((room / 456) * 0.8, 2.2));
    return { zoom, body: Math.max(300, room / zoom - frame) };
};

export function DemandBanner() {
    const [fit, setFit] = useState(fitToScreen);

    useEffect(() => {
        const onResize = () => setFit(fitToScreen());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    return (
        <div style={{ zoom: fit.zoom, '--dp-h': `${fit.body}px` } as CSSProperties} className="w-full">
            <DemandPreview wide />
        </div>
    );
}
