import { Link } from 'react-router-dom';
import { Calendar, PlayCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

// The homepage promise, right under the banner: what the product does and where to go next.

export default function HeroIntro() {
    const reduced = useReducedMotion();

    return (
        <section className="relative overflow-hidden px-5 py-20 sm:px-8 md:py-28" style={{ background: 'var(--color-light-bg)' }}>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(48rem_30rem_at_85%_20%,rgba(37,99,235,0.1),transparent),radial-gradient(36rem_26rem_at_0%_100%,rgba(249,115,22,0.1),transparent)]" />
            <motion.div
                initial={reduced ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                className="relative mx-auto flex max-w-4xl flex-col items-center text-center"
            >
                <p className="mb-5 flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium" style={{ borderColor: 'var(--color-orange)', color: 'var(--color-orange-dark)', background: 'rgba(255,255,255,0.85)' }}>
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-orange)', boxShadow: '0 0 8px var(--color-orange)' }} />
                    Generation-9 AI &bull; Live in Enterprise Today
                </p>
                <h2 className="mb-5 text-balance font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.1] text-[#0B1030]">
                    AI That <span className="text-gradient-brand">Predicts Demand,</span> So You Never Have to Guess
                </h2>
                <p className="mb-8 max-w-2xl text-pretty text-[clamp(16px,1.3vw,20px)] leading-relaxed text-slate-600">
                    9 smart AI agents work together to watch your supply chain and make decisions in real time &mdash; helping you stay ahead before problems even happen.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                    <Link to="/book-demo" className="bg-gradient-brand flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-1" style={{ boxShadow: '0 4px 20px rgba(249,115,22,0.3)' }}>
                        <Calendar size={18} aria-hidden="true" /> Book a Free Demo
                    </Link>
                    <a href="#how-it-works-light" className="flex items-center gap-2 rounded-xl border px-6 py-3 font-semibold transition-all hover:-translate-y-1 hover:bg-cyan-500/10" style={{ borderColor: 'var(--color-cyan)', color: '#0369A1' }}>
                        <PlayCircle size={18} aria-hidden="true" /> See How It Works
                    </a>
                </div>
                <p className="mt-8 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-slate-500">
                    Trusted by teams in FMCG &middot; Retail &middot; Pharma &middot; Manufacturing &middot; E-Commerce
                </p>
            </motion.div>
        </section>
    );
}
