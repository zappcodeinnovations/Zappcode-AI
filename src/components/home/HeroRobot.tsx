import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, PlayCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties } from 'react';
import Navbar from '../Navbar';
import Robot3D from './Robot3D';
import NeuronField3D from './NeuronField3D';

// Homepage banner: headline on the left, the living robot on the right, 3D neurons behind.

export default function HeroRobot() {
    const reduced = useReducedMotion();

    return (
        <section
            className="relative flex min-h-svh flex-col overflow-hidden"
            // --fig: figure width on desktop. It is as tall as the space under the navbar, unless the window is too narrow.
            style={{ background: 'var(--color-navy)', '--fig': 'min((100svh - 68px) * 1.623, 84vw)' } as CSSProperties}
        >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55rem_36rem_at_72%_45%,rgba(37,99,235,0.24),transparent),radial-gradient(40rem_30rem_at_8%_95%,rgba(124,58,237,0.16),transparent)]" />
            <NeuronField3D />

            <div className="relative z-50">
                <Navbar />
            </div>

            {/* Shade under the text, over the robot's shoulder. Its own layer, so the animation stays smooth. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-[15] hidden w-[37%] transform-gpu bg-[linear-gradient(90deg,rgba(11,18,34,0.9),rgba(11,18,34,0.7)_65%,transparent)] lg:block" />

            <div className="relative z-20 flex w-full flex-col items-center px-5 pt-28 text-center sm:px-8 lg:flex-1 lg:items-start lg:justify-center lg:px-[4vw] lg:pb-10 lg:pt-20 lg:text-left">
                {/* The column ends where the robot's head begins. */}
                <div className="@container flex w-full max-w-3xl flex-col items-center lg:w-[clamp(290px,calc(96vw_-_var(--fig)*0.81_-_16px),720px)] lg:items-start">
                    <p className="ai-in mb-5 flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium" style={{ borderColor: 'var(--color-orange)', color: 'var(--color-orange)', background: 'rgba(15,23,42,0.4)' }}>
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-orange)', boxShadow: '0 0 8px var(--color-orange)' }} />
                        Generation-9 AI &bull; Live in Enterprise Today
                    </p>
                    <h1 className="ai-in mb-5 text-balance font-display text-[clamp(2.4rem,min(11cqw,9svh),4.5rem)] leading-[1.1] text-white">
                        AI That <span className="text-gradient-brand">Predicts Demand,</span> So You Never Have to Guess
                    </h1>
                    <p className="ai-in mb-7 max-w-xl text-pretty text-[clamp(16px,3cqw,20px)] leading-relaxed text-slate-300">
                        9 smart AI agents work together to watch your supply chain and make decisions in real time &mdash; helping you stay ahead before problems even happen.
                    </p>
                    <div className="ai-in flex flex-wrap justify-center gap-4 @max-md:gap-2.5 lg:justify-start">
                        <Link to="/book-demo" className="bg-gradient-brand flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white @max-md:px-3.5 @max-md:text-sm transition-transform hover:-translate-y-1" style={{ boxShadow: '0 4px 20px rgba(249,115,22,0.3)' }}>
                            <Calendar size={18} aria-hidden="true" /> Book a Free Demo
                        </Link>
                        <a href="#how-it-works-light" className="flex items-center gap-2 rounded-xl border px-6 py-3 font-semibold @max-md:px-3.5 @max-md:text-sm transition-all hover:-translate-y-1 hover:bg-cyan-500/10" style={{ borderColor: 'var(--color-cyan)', color: 'var(--color-cyan)' }}>
                            <PlayCircle size={18} aria-hidden="true" /> See How It Works
                        </a>
                    </div>
                    <p className="mt-8 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-slate-400">
                        Trusted by teams in FMCG &middot; Retail &middot; Pharma &middot; Manufacturing &middot; E-Commerce
                    </p>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, x: reduced ? 0 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                role="img"
                aria-label="A robot working at an AI dashboard"
                className="relative z-10 mt-8 aspect-[1440/887] w-[108%] shrink-0 select-none self-center lg:absolute lg:bottom-0 lg:right-[calc(var(--fig)*-0.045)] lg:mt-0 lg:w-[var(--fig)] lg:self-auto lg:[mask-image:linear-gradient(90deg,transparent,#000_15%)]"
            >
                <Robot3D />
            </motion.div>

            <motion.div
                aria-hidden="true"
                className="absolute bottom-5 left-[4vw] z-20 hidden lg:[@media(min-height:880px)]:block"
                animate={reduced ? undefined : { y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
                <ChevronDown size={24} className="text-slate-500" />
            </motion.div>
        </section>
    );
}
