import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, motion } from 'framer-motion';
import { Pause, Play, Plug, RefreshCcw, Settings } from 'lucide-react';
import adoptColor from '../../assets/process/adopt-color.webp';
import adoptGrey from '../../assets/process/adopt-grey.webp';
import automateColor from '../../assets/process/automate-color.webp';
import automateGrey from '../../assets/process/automate-grey.webp';
import evolveColor from '../../assets/process/evolve-color.webp';
import evolveGrey from '../../assets/process/evolve-grey.webp';

// "Getting Started Is Simple", one step at a time. It plays by itself, and
// scrolling moves it along too. Each card arrives in black and white; a drop of
// water falls on it and the colour spreads from where it lands.

const steps = [
    { title: 'Adopt', icon: Plug, tone: '#2563EB', color: adoptColor, grey: adoptGrey, desc: "We connect Zappcode's AI agents to your current systems — no need to replace anything you already use." },
    { title: 'Automate', icon: Settings, tone: '#EA580C', color: automateColor, grey: automateGrey, desc: 'The AI agents start handling forecasting, pricing, and planning decisions — working around the clock without needing manual input.' },
    { title: 'Evolve', icon: RefreshCcw, tone: '#9333EA', color: evolveColor, grey: evolveGrey, desc: 'The system keeps learning and improving every day, so it gets smarter and more accurate over time.' },
];

const facts = [
    { text: '6–8 weeks to go live', dot: '#3B82F6' },
    { text: 'No disruption to your current setup', dot: '#F97316' },
    { text: 'Works 24/7', dot: '#06B6D4' },
];

const DROP = 0.26; // share of the animation spent falling; the rest is the colour spreading
const SPLIT = 0.3; // how far into a step's scroll the drop falls

// Each step has two phases: black and white (even), then with colour (odd).
const PHASES = steps.length * 2;
const GREY_MS = 1500;
const COLOUR_MS = 4500; // includes the 1.9s the drop and spread take

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const spread = (t: number) => 1 - (1 - clamp((t - DROP) / (1 - DROP))) ** 2;

/** The wavy front of the water: points around the landing spot, in a 100 x 150 box. */
function front(t: number) {
    const s = spread(t);
    const radius = s * 105;
    const wave = 1 - s;
    return Array.from({ length: 64 }, (_, i) => {
        const a = (i / 64) * Math.PI * 2;
        const r = radius * (1 + wave * (0.09 * Math.sin(7 * a + s * 14) + 0.05 * Math.sin(11 * a - s * 9)));
        return [49 + r * Math.cos(a), 75 + r * Math.sin(a)];
    });
}

function Card({ index, shown, wet }: { index: number; shown: boolean; wet: boolean }) {
    const step = steps[index];
    const reduced = useReducedMotion();
    const t = useMotionValue(0);
    const [coloured, setColoured] = useState(false);

    useEffect(() => {
        if (!shown) {
            // Once it has faded out, reset it so it comes back in black and white.
            const reset = setTimeout(() => t.set(0), 500);
            return () => clearTimeout(reset);
        }
        const controls = animate(t, wet ? 1 : 0, { duration: reduced ? 0 : wet ? 1.9 : 0.7, ease: 'linear' });
        return () => controls.stop();
    }, [shown, wet, reduced, t]);
    useMotionValueEvent(t, 'change', (v) => setColoured(v > DROP));

    const clipPath = useTransform(t, (v) => {
        if (v >= 1) return 'none';
        if (v <= DROP) return 'inset(50%)';
        return `polygon(${front(v).map(([x, y]) => `${x.toFixed(2)}% ${(y / 1.5).toFixed(2)}%`).join(',')})`;
    });
    const edge = useTransform(t, (v) => (v > DROP ? `M${front(v).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z` : 'M0 0'));
    // The outline of the water is gone before it grows much wider than the card.
    const edgeOpacity = useTransform(t, [DROP, DROP + 0.04, 0.4, 0.52], [0, 0.8, 0.4, 0]);
    // The drop speeds up as it falls, then is gone when it lands.
    const dropTop = useTransform(t, (v) => `${-12 + 59 * clamp(v / DROP) ** 2}%`);
    const dropOpacity = useTransform(t, [0, 0.02, DROP - 0.005, DROP], [0, 1, 1, 0]);
    const ring = useTransform(t, [DROP, 0.7], [0, 1]);
    const ringOpacity = useTransform(t, [DROP - 0.01, DROP + 0.02, 0.7], [0, 1, 0]);
    const splash = useTransform(t, [DROP, DROP + 0.22], [0, 1]);
    const splashOpacity = useTransform(t, [DROP - 0.01, DROP + 0.01, DROP + 0.22], [0, 1, 0]);

    return (
        <div className="flex h-full flex-col items-center gap-3">
            <p
                className="shrink-0 px-5 py-2 text-[14px] font-bold transition-colors duration-500"
                style={{ borderRadius: 999, background: coloured ? step.tone : '#E2E8F0', color: coloured ? '#fff' : '#475569' }}
            >
                {coloured ? 'With Zappcode AI' : 'Without Zappcode AI'}
            </p>
            <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                <div className="relative aspect-[2/3] h-full max-h-[640px] max-w-full">
                    <img src={step.grey} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
                    <motion.img src={step.color} alt={`${step.title}: ${step.desc}`} style={{ clipPath }} className="absolute inset-0 h-full w-full object-contain" />

                    <svg aria-hidden="true" viewBox="0 0 100 150" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
                        <motion.path d={edge} stroke={step.tone} strokeWidth="0.9" style={{ opacity: edgeOpacity }} />
                        {!reduced && [1, 0.62].map((size) => (
                            <motion.ellipse key={size} cx="49" cy="75" rx={34 * size} ry={13 * size} stroke={step.tone} strokeWidth="1" style={{ scale: ring, opacity: ringOpacity }} />
                        ))}
                        {!reduced && [-150, -120, -90, -60, -30].map((deg) => (
                            <motion.circle
                                key={deg}
                                cx={49 + 20 * Math.cos((deg * Math.PI) / 180)}
                                cy={75 + 20 * Math.sin((deg * Math.PI) / 180)}
                                r="1.5"
                                fill={step.tone}
                                style={{ opacity: splashOpacity, scale: splash }}
                            />
                        ))}
                    </svg>

                    {!reduced && (
                        <motion.svg aria-hidden="true" viewBox="0 0 20 30" className="pointer-events-none absolute left-[44.5%] w-[9%] overflow-visible drop-shadow-lg" style={{ top: dropTop, opacity: dropOpacity }}>
                            <path d="M10 0 C13 9 19 15 19 21 A9 9 0 1 1 1 21 C1 15 7 9 10 0 Z" fill={step.tone} />
                            <path d="M5.5 20 C5.5 17 7 15 8.5 13" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
                        </motion.svg>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ProcessReveal() {
    const track = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
    const stage = useRef<HTMLDivElement>(null);
    const inView = useInView(stage, { amount: 0.6 });
    const [phase, setPhase] = useState(0);
    const [paused, setPaused] = useState(false);
    const scrolled = useRef(0);
    const at = { step: Math.floor(phase / 2), wet: phase % 2 === 1 };
    const running = inView && !paused && !reduced;

    useEffect(() => {
        if (!running) return;
        const next = setTimeout(() => setPhase((p) => (p + 1) % PHASES), phase % 2 ? COLOUR_MS : GREY_MS);
        return () => clearTimeout(next);
    }, [running, phase]);

    // Scrolling down only ever moves forward and scrolling up only back, so it never fights the autoplay.
    useMotionValueEvent(scrollYProgress, 'change', (p) => {
        const position = clamp(p) * steps.length;
        const step = Math.min(Math.floor(position), steps.length - 1);
        const target = step * 2 + (position - step > SPLIT ? 1 : 0);
        if (target === scrolled.current) return;
        const forward = target > scrolled.current;
        scrolled.current = target;
        setPhase((now) => (forward ? Math.max(now, target) : Math.min(now, target)));
    });

    return (
        <section id="how-it-works-light" className="relative bg-[#F8FAFC]">
            {/* Three screens of scrolling; the view inside stays put while it happens. */}
            <div ref={track} className="relative h-[250svh]">
                <div ref={stage} className="sticky top-0 flex h-svh flex-col px-[clamp(20px,5vw,64px)] pb-4 pt-[76px]">
                    <header className="shrink-0 text-center">
                        <p className="font-mono text-[12px] font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--color-orange)' }}>The process</p>
                        <h2 className="mt-1 text-[clamp(1.9rem,3.8vw,3.25rem)] font-bold leading-[1.1]" style={{ fontFamily: "'DM Serif Display', serif", color: 'var(--color-navy)' }}>
                            Getting Started Is Simple
                        </h2>
                        <p className="mt-1 text-[clamp(15px,1.5vw,19px)] [@media(max-height:699px)]:hidden" style={{ color: 'var(--color-text-gray)' }}>
                            Three easy steps — no complicated setup, no long waiting.
                        </p>
                    </header>

                    <div className="mx-auto mt-3 flex min-h-0 w-full max-w-[1136px] flex-1 flex-col gap-3 lg:grid lg:grid-cols-[45%_1fr] lg:grid-rows-1 lg:items-center lg:gap-16">
                        <ol className="order-2 shrink-0 lg:order-1 lg:space-y-3">
                            {steps.map((step, i) => {
                                const active = i === at.step;
                                const done = i < at.step || (active && at.wet);
                                return (
                                    <li key={step.title} className={`${active ? '' : 'max-lg:hidden'} flex gap-5`}>
                                        <span
                                            aria-hidden="true"
                                            className="hidden h-12 w-12 shrink-0 items-center justify-center self-center border-2 border-white transition-all duration-500 lg:flex"
                                            style={{ borderRadius: 999, color: done ? step.tone : '#94A3B8', background: done ? `${step.tone}14` : '#EEF2F7', boxShadow: active ? `0 0 28px ${step.tone}55` : 'none' }}
                                        >
                                            <step.icon size={23} />
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setPhase(i * 2)}
                                            aria-current={active ? 'step' : undefined}
                                            className={`flex-1 cursor-pointer rounded-xl border-2 bg-white p-4 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-500 ${active ? '' : 'opacity-55 hover:opacity-90'}`}
                                            style={{ borderColor: active ? step.tone : '#E8EDF5' }}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="px-2.5 py-0.5 text-[13px] font-bold" style={{ borderRadius: 999, color: done ? step.tone : '#64748B', background: done ? `${step.tone}14` : '#F1F5F9' }}>0{i + 1}</span>
                                                <span className="font-serif text-lg font-bold text-slate-900">{step.title}</span>
                                            </span>
                                            <span className="mt-1.5 block text-[13px] leading-relaxed text-slate-500 md:text-sm">{step.desc}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>

                        <div className="relative order-1 min-h-0 flex-1 lg:order-2 lg:h-full">
                            {!reduced && (
                                <button
                                    type="button"
                                    onClick={() => setPaused((v) => !v)}
                                    aria-label={paused ? 'Play the steps' : 'Pause the steps'}
                                    className="absolute right-0 top-0 z-30 flex h-10 w-10 cursor-pointer items-center justify-center border border-slate-300 bg-white text-slate-600 transition-colors hover:bg-slate-100"
                                    style={{ borderRadius: 999 }}
                                >
                                    {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                                </button>
                            )}
                            {steps.map((step, i) => (
                                <div
                                    key={step.title}
                                    aria-hidden={i !== at.step}
                                    className={`absolute inset-0 transition-all duration-500 ease-out motion-reduce:transition-none ${i === at.step ? 'opacity-100' : `pointer-events-none invisible opacity-0 ${i < at.step ? '-translate-y-10' : 'translate-y-10'}`}`}
                                >
                                    <Card index={i} shown={i === at.step} wet={i === at.step && at.wet} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-6 pb-12">
                <ul className="mx-auto flex w-full flex-col items-center gap-3 border border-slate-200 bg-white px-8 py-5 shadow-lg md:w-fit md:flex-row md:gap-10" style={{ borderRadius: 32 }}>
                    {facts.map((fact) => (
                        <li key={fact.text} className="flex items-center gap-3 text-[15px] font-bold text-slate-800">
                            <span aria-hidden="true" className="h-2.5 w-2.5" style={{ borderRadius: 999, background: fact.dot, boxShadow: `0 0 8px ${fact.dot}` }} />
                            {fact.text}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
