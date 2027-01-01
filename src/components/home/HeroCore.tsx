import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PlayCircle } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import Navbar from '../Navbar';
import ParticleField from './ParticleField';
import { drop } from './ripple';
import { useCurtainOpen } from './curtain';

// Homepage banner: a clean white screen. The headline rises into place word by word, the rest
// follows it up, and the particles open around them.

// each gradient word carries its own stretch of the brand colours, so the two read as one run
const HEADLINE = [
    { text: 'Make' }, { text: 'Smarter' }, { text: 'Business' }, { text: 'Decisions' }, { text: 'with' }, { text: 'AI-Powered' },
    { text: 'Supply', gradient: 'linear-gradient(90deg, var(--color-orange), var(--color-blue))' },
    { text: 'Chain', gradient: 'linear-gradient(90deg, var(--color-blue), var(--color-cyan))' },
    { text: 'Intelligence' },
];

// when something should start moving, in milliseconds
const at = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

function Headline({ start }: { start: number }) {
    return (
        <h1 aria-label={HEADLINE.map((word) => word.text).join(' ')} className="mb-6 text-balance font-display text-[clamp(2.4rem,min(5.4vw,10.5svh),5rem)] leading-[1.1] text-[#0B1030]">
            {HEADLINE.map((word, i) => (
                <span key={word.text} aria-hidden="true">
                    <span className="hero-word">
                        <span className={word.gradient ? 'text-gradient-brand' : undefined} style={{ ...at(start + i * 45), backgroundImage: word.gradient }}>
                            {word.text}
                        </span>
                    </span>{' '}
                </span>
            ))}
        </h1>
    );
}

export default function HeroCore() {
    const reduced = useReducedMotion();
    const root = useRef<HTMLElement>(null);
    // everything here waits for the opening film to let the page through; without one it starts straight away
    const open = useCurtainOpen();
    const start = 100;
    const [settled, setSettled] = useState(false);

    // the particles open once the headline is up
    useEffect(() => {
        if (!open) return;
        const timer = window.setTimeout(() => setSettled(true), reduced ? 0 : start + 1100);
        return () => window.clearTimeout(timer);
    }, [open, reduced]);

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
        <section ref={root} className={`relative flex min-h-svh flex-col overflow-hidden bg-white text-[#0B1030] ${open ? '' : 'hero-waiting'}`}>
            <ParticleField on={settled} />

            <div className="relative z-50">
                <Navbar />
            </div>

            <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-5 pb-12 pt-28 text-center sm:px-8">
                <div className="flex max-w-5xl flex-col items-center">
                    <p translate="no" className="hero-up mb-5 font-head text-[clamp(1.6rem,2.5vw,2.4rem)] font-semibold tracking-tight" style={at(start)}>
                        Zappkode <span className="text-gradient-brand">AI</span>
                    </p>
                    <Headline start={start} />
                    <p className="hero-up mb-8 max-w-2xl text-pretty text-[clamp(16px,1.3vw,20px)] leading-relaxed text-slate-600" style={at(start + 460)}>
                        Nine intelligent AI agents work together to monitor your supply chain, analyze real-time data and deliver actionable insights&mdash;helping you anticipate disruptions, optimize operations and make smarter business decisions.
                    </p>
                    <div className="hero-up flex flex-wrap justify-center gap-4" style={at(start + 540)}>
                        <Link to="/book-demo" className="bg-gradient-brand flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-1">
                            <Calendar size={18} aria-hidden="true" /> Book a Free Demo
                        </Link>
                        <a href="#how-it-works-light" className="flex items-center gap-2 rounded-xl border bg-white px-6 py-3 font-semibold transition-all hover:-translate-y-1 hover:bg-cyan-50" style={{ borderColor: 'var(--color-cyan)', color: '#0369A1' }}>
                            <PlayCircle size={18} aria-hidden="true" /> See How It Works
                        </a>
                    </div>
                    <p className="hero-up mt-9 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-slate-500" style={at(start + 640)}>
                        Trusted by teams in FMCG &middot; Retail &middot; Pharma &middot; Manufacturing &middot; E-Commerce
                    </p>
                </div>
            </div>
        </section>
    );
}
