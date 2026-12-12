import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Activity, Cpu, ShieldCheck } from 'lucide-react';
import robot from '../../assets/robot.webp';
import { Section } from './ui';
import { headline } from './styles';

// "The problem", seen by the robot: three readouts built like its own armour
// (white shell, black visor, light strip), each wired back to its head.

const EYE = '#38BDF8';

const readouts = [
    { value: 73, decimals: 0, prefix: '', suffix: '%', label: 'Forecasts turn out wrong', led: '#38BDF8', meter: 'share' },
    { value: 2.3, decimals: 1, prefix: '₹', suffix: 'Cr', label: 'Lost every year, per product', led: '#FB923C', meter: 'months' },
    { value: 4.7, decimals: 1, prefix: '', suffix: ' days', label: 'Time taken to react to a market change', led: '#A78BFA', meter: 'days' },
] as const;

const tags = [
    { icon: Cpu, text: 'AI-Powered Planning' },
    { icon: ShieldCheck, text: 'Enterprise Ready' },
    { icon: Activity, text: 'Real-Time Signals' },
];

// Wire from each plate to the robot: the outer two bend towards the middle one.
const wires = ['M64 50 H44 L16 78 H0', 'M64 50 H0', 'M64 50 H44 L16 22 H0'];

const chamfer = (size: number) =>
    `polygon(${size}px 0, 100% 0, 100% calc(100% - ${size}px), calc(100% - ${size}px) 100%, 0 100%, 0 ${size}px)`;

/** Runs from 0 to 1 once, after `delay` ms, when `run` turns true. */
function usePowerUp(run: boolean, delay: number) {
    const reduced = useReducedMotion();
    const [progress, setProgress] = useState(0);
    useEffect(() => {
        if (!run || reduced) return;
        let frame = 0;
        const start = performance.now() + delay;
        const step = (now: number) => {
            const t = Math.min(Math.max((now - start) / 1400, 0), 1);
            setProgress(1 - (1 - t) ** 3);
            if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [run, delay, reduced]);
    return reduced ? 1 : progress;
}

/** `filled` cells out of `count`; the last one can be partly lit. */
function Cells({ count, filled, led }: { count: number; filled: number; led: string }) {
    return (
        <div aria-hidden="true" className="flex h-2 gap-[3px]">
            {Array.from({ length: count }, (_, i) => (
                <span key={i} className="relative flex-1 bg-white/10">
                    <span
                        className="absolute inset-y-0 left-0"
                        style={{
                            width: `${Math.min(Math.max(filled - i, 0), 1) * 100}%`,
                            background: led,
                            boxShadow: `0 0 8px ${led}`,
                        }}
                    />
                </span>
            ))}
        </div>
    );
}

function Plate({ index, run, onLook }: { index: number; run: boolean; onLook: (index: number | null) => void }) {
    const r = readouts[index];
    const progress = usePowerUp(run, index * 300);
    const shown = `${r.prefix}${(r.value * progress).toFixed(r.decimals)}${r.suffix}`;

    // Each meter shows what its number is counting: a share of 100, a year in months, a week in days.
    const meter = r.meter === 'share'
        ? { count: 25, filled: (r.value / 100) * 25 }
        : r.meter === 'months'
            ? { count: 12, filled: 12 }
            : { count: 7, filled: r.value };

    return (
        <li className="group relative" onPointerEnter={() => onLook(index)} onPointerLeave={() => onLook(null)}>
            <svg
                aria-hidden="true"
                viewBox="0 0 64 100"
                preserveAspectRatio="none"
                className="absolute right-full top-[calc(50%-50px)] hidden h-[100px] w-10 overflow-visible lg:block xl:w-16"
                fill="none"
            >
                <path d={wires[index]} stroke={r.led} strokeOpacity="0.3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                <path d={wires[index]} stroke={r.led} strokeWidth="2.5" pathLength={100} strokeDasharray="18 200" className="ai-signal" style={{ animationDelay: `${index * 0.5}s` }} />
            </svg>

            {/* White shell */}
            <div className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:-translate-x-1">
                <div className="relative bg-linear-to-br from-[#F4F6FB] via-[#B9C1D3] to-[#737C93] py-[7px] pl-[18px] pr-[7px]" style={{ clipPath: chamfer(20) }}>
                    <span aria-hidden="true" className="absolute bottom-4 left-[7px] top-6 w-1" style={{ background: r.led, boxShadow: `0 0 10px 1px ${r.led}` }} />
                    {/* Black visor */}
                    <div className="relative overflow-hidden bg-[#05060E] px-5 py-3.5" style={{ clipPath: chamfer(15) }}>
                        <span aria-hidden="true" className="absolute -top-1/2 right-6 h-[200%] w-16 rotate-[28deg] bg-white/[0.05]" />
                        <p className="font-head text-[clamp(1.85rem,3vw,2.5rem)] font-light leading-none tracking-[-0.03em] tabular-nums text-white" style={{ textShadow: `0 0 18px ${r.led}99` }}>
                            <span aria-hidden="true">{shown}</span>
                            <span className="sr-only">{`${r.prefix}${r.value}${r.suffix}`}</span>
                        </p>
                        <p className="mb-3 mt-1.5 text-[13px] leading-snug text-slate-300">{r.label}</p>
                        <Cells count={meter.count} filled={meter.filled * progress} led={r.led} />
                    </div>
                </div>
            </div>
        </li>
    );
}

/** Circuit-board traces behind the whole section. */
function Circuit() {
    return (
        <>
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-sky-300/[0.09]">
                <defs>
                    <pattern id="circuit" width="180" height="180" patternUnits="userSpaceOnUse">
                        <g fill="none" stroke="currentColor" strokeWidth="1.2">
                            <path d="M0 30 H48 L68 50 H120 L132 38 H180" />
                            <path d="M90 0 V22 L108 40 V50" />
                            <path d="M0 126 H22 L44 104 H92" />
                            <path d="M150 180 V132 L128 110 V86" />
                            <path d="M90 180 V150 L66 126" />
                        </g>
                        <g fill="currentColor">
                            <circle cx="108" cy="50" r="3" />
                            <circle cx="92" cy="104" r="3" />
                            <circle cx="128" cy="86" r="3" />
                            <circle cx="66" cy="126" r="3" />
                        </g>
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#circuit)" />
            </svg>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.18),transparent_55%,#07081A_95%)]" />
        </>
    );
}

export default function ProblemScan() {
    const ref = useRef<HTMLDivElement>(null);
    const seen = useInView(ref, { once: true, amount: 0.3 });
    const [looking, setLooking] = useState<number | null>(null);
    // The eyes take the colour of the readout under the pointer.
    const eye = looking === null ? EYE : readouts[looking].led;

    return (
        <Section tone="night" id="problem" className="py-10 md:py-12" backdrop={<Circuit />}>
            <div ref={ref} className="grid items-center gap-10 lg:min-h-[min(calc(100svh-9rem),620px)] lg:grid-cols-[1fr_0.95fr_1fr] lg:gap-0">
                <div>
                    <h2 className={`${headline} text-[clamp(2rem,3.4vw,3.25rem)] leading-[1.08]`}>
                        Most Companies Are Still Guessing Demand
                    </h2>
                    <p className="mt-5 max-w-xl text-pretty leading-relaxed text-slate-300">
                        Many businesses still plan using spreadsheets and old reports. By the time they notice a problem,
                        it's already too late &mdash; leading to lost sales, wasted stock, and missed opportunities.
                    </p>
                    <p className="mt-5 max-w-xl border-l-2 border-cyan-400 pl-4 text-[15px] leading-relaxed text-slate-400">
                        "Nearly 9 out of 10 companies still can't predict demand accurately."
                    </p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                        {tags.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-2 bg-white/[0.07] px-3 py-2 text-[12.5px] font-medium text-slate-200" style={{ clipPath: chamfer(8) }}>
                                <Icon size={14} aria-hidden="true" className="text-cyan-300" />
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Head and shoulders of the robot. The overlay uses the picture's own pixel positions. */}
                <div aria-hidden="true" className="relative mx-auto aspect-[1010/780] w-full max-w-[460px] overflow-hidden [mask-image:linear-gradient(#000_72%,transparent)]">
                    <div className="absolute inset-0 [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)]">
                        <img src={robot} alt="" loading="lazy" className="absolute left-[-14.85%] top-0 w-[129.9%] max-w-none" />
                    </div>
                    <svg viewBox="150 0 1010 780" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
                        <g stroke={eye} className="ai-eyes transition-[stroke] duration-300">
                            <path d="M524 298 L601 330 M718 330 L796 298" strokeWidth="30" strokeOpacity="0.35" style={{ filter: 'blur(14px)' }} />
                            <path d="M524 298 L601 330 M718 330 L796 298" strokeWidth="9" />
                        </g>
                    </svg>
                </div>

                <ul className="grid gap-4 lg:pl-10 xl:pl-16">
                    {readouts.map((r, i) => <Plate key={r.label} index={i} run={seen} onLook={setLooking} />)}
                </ul>
            </div>
        </Section>
    );
}
