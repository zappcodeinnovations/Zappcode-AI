import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PlayCircle } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import Navbar from '../Navbar';
import ParticleField from './ParticleField';
import { drop } from './ripple';

// Homepage banner: a clean white screen. The headline types itself out first, then the rest
// fades in and the particles open around it.

const HEADLINE = [
    { text: 'AI That ', brand: false },
    { text: 'Predicts Demand,', brand: true },
    { text: ' So You Never Have to Guess', brand: false },
];
const LENGTH = HEADLINE.reduce((sum, part) => sum + part.text.length, 0);
// where each part begins in the headline
const STARTS = HEADLINE.map((_, i) => HEADLINE.slice(0, i).reduce((sum, part) => sum + part.text.length, 0));

function useTyped() {
    const [count, setCount] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? LENGTH : 0));
    useEffect(() => {
        if (count >= LENGTH) return;
        const timer = window.setTimeout(() => setCount(count + 1), count === 0 ? 400 : 45);
        return () => window.clearTimeout(timer);
    }, [count]);
    return count;
}

// Every letter is laid out from the start and only shown when typed, so nothing moves about.
function Headline({ typed }: { typed: number }) {
    return (
        <h1 aria-label={HEADLINE.map((part) => part.text).join('')} className="mb-6 text-balance font-display text-[clamp(2.4rem,min(5.4vw,10.5svh),5rem)] leading-[1.1] text-[#0B1030]">
            {HEADLINE.map((part, i) => {
                const start = STARTS[i];
                const done = Math.min(Math.max(typed - start, 0), part.text.length);
                const caret = typed < LENGTH && typed >= start && typed < start + part.text.length;
                return (
                    <span key={part.text} aria-hidden="true" className={part.brand ? 'text-gradient-brand' : undefined}>
                        {part.text.slice(0, done)}
                        {caret && <span className="relative"><span className="bg-gradient-brand absolute left-[0.04em] top-[0.12em] h-[0.95em] w-[3px] rounded-full" /></span>}
                        <span className="invisible">{part.text.slice(done)}</span>
                    </span>
                );
            })}
        </h1>
    );
}

export default function HeroCore() {
    const reduced = useReducedMotion();
    const root = useRef<HTMLElement>(null);
    const typed = useTyped();
    const done = typed >= LENGTH;
    const reveal = `transition-[opacity,translate,visibility] duration-700 ${done ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'}`;

    // A tap anywhere on the banner sends a water ripple through the particles. The words stay still.
    useEffect(() => {
        const section = root.current;
        if (!section || reduced) return;
        const tap = (event: PointerEvent) => {
            const box = section.getBoundingClientRect();
            if (event.clientY < box.top || event.clientY > box.bottom || (event.target as Element).closest('nav, header')) return;
            drop(event.clientX, event.clientY);
        };
        window.addEventListener('pointerdown', tap, { passive: true });
        return () => window.removeEventListener('pointerdown', tap);
    }, [reduced]);

    return (
        <section ref={root} className="relative flex min-h-svh flex-col overflow-hidden bg-white text-[#0B1030]">
            <ParticleField on={done} />

            <div className="relative z-50">
                <Navbar />
            </div>

            <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-28 text-center sm:px-8">
                <div className="flex max-w-5xl flex-col items-center">
                    <p translate="no" className={`mb-5 font-head text-[clamp(1.6rem,2.5vw,2.4rem)] font-semibold tracking-tight ${reveal}`}>
                        Zappkode <span className="text-gradient-brand">AI</span>
                    </p>
                    <Headline typed={typed} />
                    <p className={`mb-8 max-w-2xl text-pretty text-[clamp(16px,1.3vw,20px)] leading-relaxed text-slate-600 ${reveal}`}>
                        9 smart AI agents work together to watch your supply chain and make decisions in real time &mdash; helping you stay ahead before problems even happen.
                    </p>
                    <div className={`flex flex-wrap justify-center gap-4 delay-150 ${reveal}`}>
                        <Link to="/book-demo" className="bg-gradient-brand flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-1">
                            <Calendar size={18} aria-hidden="true" /> Book a Free Demo
                        </Link>
                        <a href="#how-it-works-light" className="flex items-center gap-2 rounded-xl border bg-white px-6 py-3 font-semibold transition-all hover:-translate-y-1 hover:bg-cyan-50" style={{ borderColor: 'var(--color-cyan)', color: '#0369A1' }}>
                            <PlayCircle size={18} aria-hidden="true" /> See How It Works
                        </a>
                    </div>
                    <p className={`mt-9 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-slate-500 delay-300 ${reveal}`}>
                        Trusted by teams in FMCG &middot; Retail &middot; Pharma &middot; Manufacturing &middot; E-Commerce
                    </p>
                </div>
            </div>
        </section>
    );
}
