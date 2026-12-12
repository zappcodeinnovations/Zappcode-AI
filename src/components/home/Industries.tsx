import { useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import manufacturing from '../../assets/sections/manufacturing.png';
import retail from '../../assets/sections/retails.png';
import pharma from '../../assets/sections/pharma.png';
import fmcg from '../../assets/sections/fmcg.png';
import ecommerce from '../../assets/sections/manufacturing-product.png'; // no e-commerce image yet
import { Section } from './ui';
import { headline } from './styles';

const industries = [
    {
        name: 'Manufacturing', image: manufacturing, title: 'Plan production around real demand',
        desc: 'Match what you produce to what customers actually need, reducing waste and delays.',
        stat: ['23%', 'better planning accuracy across plants'],
        features: ['Demand signals', 'Capacity matching', 'Waste reduction'],
    },
    {
        name: 'Retail', image: retail, title: 'Never run out, never overstock',
        desc: 'Keep every store stocked with exactly what it needs, no more and no less.',
        stat: ['64%', 'fewer out-of-stock moments'],
        features: ['Demand forecast', 'Smart reorder', 'Stock health'],
    },
    {
        name: 'Pharma', image: pharma, title: 'Predict demand safely and accurately',
        desc: 'Keep medicines available when needed, while cutting waste from expired stock.',
        stat: ['41%', 'less expired inventory'],
        features: ['Cold-chain forecasting', 'Expiry tracking', 'Batch traceability'],
    },
    {
        name: 'FMCG', image: fmcg, title: 'Keep up with trends, fast',
        desc: 'React to changing consumer demand in days, not weeks.',
        stat: ['3.5×', 'better returns on promotions'],
        features: ['Trend detection', 'Promo planning', 'Waste reduction'],
    },
    {
        name: 'E-Commerce', image: ecommerce, title: 'Handle millions of products with ease',
        desc: 'Keep inventory in the right place so orders ship faster and cheaper.',
        stat: ['28%', 'fewer split shipments'],
        features: ['SKU-level forecasting', 'Fulfilment routing', 'Inventory placement'],
    },
];

const SECONDS = 5; // how long each industry stays open before the next

export default function Industries() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [holding, setHolding] = useState(false); // keyboard focus is inside the panels
    const panels = useRef<HTMLDivElement>(null);
    const inView = useInView(panels, { amount: 0.4 });
    const running = inView && !paused && !holding;

    return (
        <Section tone="paper" id="use-cases" className="pt-16 md:pt-20">
            <div className="mb-8 flex items-center justify-between gap-4">
                <h2 className={`${headline} text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1]`}>
                    Built for the industries that can’t afford mistakes
                </h2>
                <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Play the industry tour' : 'Pause the industry tour'}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#0B1030]/25 text-[#0B1030] hover:bg-[#0B1030]/5 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                    {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                </button>
            </div>

            {/* Panels open sideways on large screens and downwards on small ones.
                On large screens their height follows the window, so the section fits in one view. */}
            <div
                ref={panels}
                onFocus={(e) => setHolding(e.target.matches(':focus-visible'))}
                onBlur={() => setHolding(false)}
                className="@container flex flex-col gap-px bg-[#0B1030]/15 shadow-[0_24px_60px_rgba(15,23,42,0.12)] lg:h-[clamp(420px,calc(100svh-17rem),600px)] lg:flex-row"
            >
                {industries.map((industry, i) => {
                    const open = i === active;
                    const id = `industry-${i}`;
                    return (
                        <div
                            key={industry.name}
                            className={`relative flex min-w-0 flex-col overflow-hidden bg-[#07081A] text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:basis-0 ${open ? 'max-lg:h-[400px] lg:grow-[6]' : 'lg:grow'}`}
                        >
                            <img src={industry.image} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${open ? 'opacity-60' : 'opacity-35'}`} />
                            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#07081A] via-[#07081A]/70 to-transparent" />

                            {/* Time left on this panel; reaching the end opens the next. */}
                            {open && (
                                <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1 bg-white/20">
                                    <span
                                        className="ai-grow block h-full bg-cyan-300"
                                        style={{
                                            animationDuration: `${SECONDS}s`,
                                            animationTimingFunction: 'linear',
                                            animationPlayState: running ? 'running' : 'paused',
                                        }}
                                        onAnimationEnd={() => setActive((i + 1) % industries.length)}
                                    />
                                </span>
                            )}

                            <h3 className={`relative ${open ? '' : 'lg:flex-1'}`}>
                                <button
                                    type="button"
                                    aria-expanded={open}
                                    aria-controls={id}
                                    onClick={() => setActive(i)}
                                    className={`flex h-full w-full cursor-pointer p-4 text-left text-xl font-semibold hover:text-cyan-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-400 lg:p-6 ${open ? 'items-start' : 'items-end'}`}
                                >
                                    <span className={open ? '' : 'lg:rotate-180 lg:[writing-mode:vertical-rl]'}>{industry.name}</span>
                                </button>
                            </h3>

                            {/* Fixed to the open panel's width (6 of 10 parts), so words do not rewrap while it opens. */}
                            <div id={id} hidden={!open} className="ai-in relative mt-auto p-5 lg:w-[60cqw] lg:px-[min(2.5rem,3vw)] lg:py-[min(2.5rem,4svh)]" style={{ animationDelay: '250ms', animationDuration: '0.8s' }}>
                                <p className={`${headline} max-w-[18ch] text-[1.7rem] leading-[1.1] lg:text-[clamp(1.75rem,6.5svh,3rem)]`}>{industry.title}</p>
                                <p className="mt-3 max-w-lg text-pretty leading-relaxed text-slate-300">{industry.desc}</p>
                                <p className="mt-[min(2rem,2.5svh)] flex flex-wrap items-baseline gap-x-4">
                                    <span className={`${headline} text-[2.5rem] leading-none text-cyan-300 lg:text-[clamp(2.5rem,8svh,3.75rem)]`}>{industry.stat[0]}</span>
                                    <span className="text-slate-300">{industry.stat[1]}</span>
                                </p>
                                {/* Left off phones so the whole section still fits one screen. */}
                                <ul className="mt-[min(2rem,2.5svh)] hidden border-t border-white/20 sm:grid sm:grid-cols-3">
                                    {industry.features.map((feature) => (
                                        <li key={feature} className="pt-3 text-[15px] text-slate-200">{feature}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    );
                })}
            </div>
        </Section>
    );
}
