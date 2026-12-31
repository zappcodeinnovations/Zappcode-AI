import { useRef, useState, useEffect } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import { TrendingDown, Package, Clock, Cpu, ShieldCheck, Activity } from 'lucide-react';

function useCountUp(target: number, active: boolean, suffix = '', prefix = '') {
    const [display, setDisplay] = useState(prefix + '0' + suffix);
    useEffect(() => {
        if (!active) return;
        let start: number | null = null;
        let raf: number;
        const step = (ts: number) => {
            if (!start) start = ts;
            const t = Math.min((ts - start) / 2000, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = target * eased;
            const formatted = target % 1 !== 0 ? val.toFixed(1) : String(Math.round(val));
            setDisplay(prefix + formatted + suffix);
            if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [active, target, suffix, prefix]);
    return display;
}

const stats = [
    { value: 73, suffix: '%', label: 'Forecasts turn out wrong', icon: TrendingDown, tone: '#2563EB', deep: '#1D4ED8' },
    { value: 2.3, suffix: 'Cr', prefix: '₹', label: 'Lost every year, per product', icon: Package, tone: '#EA580C', deep: '#C2410C' },
    { value: 4.7, suffix: ' days', label: 'Time taken to react to a market change', icon: Clock, tone: '#9333EA', deep: '#7E22CE' },
];

const tags = [
    { icon: Cpu, text: 'AI-Powered Planning', tone: '#2563EB' },
    { icon: ShieldCheck, text: 'Enterprise Ready', tone: '#EA580C' },
    { icon: Activity, text: 'Real-Time Signals', tone: '#9333EA' },
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] } }
};

export default function ProblemStatement() {
    const ref = useRef<HTMLElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.2 });

    return (
        <section 
            ref={ref} 
            id="problem" 
            className="relative pt-16 md:pt-20"
            style={{ background: 'var(--color-light-bg)' }}
        >
            <div className="relative z-10 max-w-[1200px] mx-auto" style={{ padding: '0 clamp(24px, 5vw, 64px)' }}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-stretch">
                    
                    {/* Left — Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div style={{ marginBottom: '24px' }}>
                            <span style={{
                                display: 'inline-block',
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: '11px',
                                fontWeight: 600,
                                letterSpacing: '0.15em',
                                color: 'var(--color-orange)',
                                textTransform: 'uppercase'
                            }}>
                                THE PROBLEM
                            </span>
                            <div style={{ width: '40px', height: '1px', background: 'var(--color-orange)', marginTop: '12px' }} />
                        </div>

                        <h2
                            style={{
                                fontFamily: "'DM Serif Display', serif",
                                fontSize: 'clamp(1.9rem, 3.8vw, 3.25rem)',
                                color: '#0F172A', 
                                lineHeight: 1.1,
                                marginBottom: '24px',
                                fontWeight: 700,
                                letterSpacing: '-0.02em'
                            }}
                        >
                            Turn Demand Uncertainty into Smarter, Data-Driven Decisions.
                        </h2>

                        <p
                            style={{ 
                                fontSize: 'clamp(16px, 1.5vw, 17px)', 
                                color: '#64748B', 
                                lineHeight: 1.7, 
                                maxWidth: '520px'
                            }}
                        >
                            Still relying on spreadsheets to make critical business decisions? Delayed insights and outdated data can leave your business struggling with unpredictable demand, excess inventory and missed sales opportunities.
                        </p>

                        <div className="mt-8 mb-4 max-w-[520px] border-l-2 pl-4 py-1" style={{ borderColor: 'var(--color-cyan)' }}>
                            <p style={{ fontStyle: 'italic', color: 'var(--color-text-gray)', fontSize: '15px' }}>
                                "Nearly 9 out of 10 companies still can't predict demand accurately."
                            </p>
                        </div>

                        <ul className="mt-6 grid max-w-[520px] gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 sm:flex sm:items-center sm:justify-between sm:gap-2 lg:grid lg:gap-3 xl:flex xl:gap-2">
                            {tags.map(({ icon: Icon, text, tone }) => (
                                <li key={text} className="flex items-center gap-1.5 whitespace-nowrap">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: `${tone}14`, color: tone }}>
                                        <Icon size={13} aria-hidden="true" />
                                    </span>
                                    <span className="text-[12.5px] font-semibold text-slate-700">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Right — Stats Cards */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="flex flex-col gap-5"
                    >
                        {stats.map((stat) => (
                            <StatCard key={stat.label} stat={stat} inView={inView} />
                        ))}
                    </motion.div>

                </div>
            </div>
        </section>
    );
}

function StatCard({ stat, inView }: { stat: (typeof stats)[number]; inView: boolean }) {
    const display = useCountUp(stat.value, inView, stat.suffix, stat.prefix || '');
    const Icon = stat.icon;
    const { tone, deep } = stat;

    return (
        <motion.div
            variants={cardVariants}
            whileHover={{ y: -4, boxShadow: `0 18px 40px ${tone}33` }}
            // Icon, figure and label line up on the same two edges in all three cards.
            className="flex flex-1 items-center gap-5 rounded-[20px] border-2 px-6 py-5 md:gap-7 md:px-8"
            style={{
                background: `linear-gradient(105deg, #FFFFFF 35%, ${tone}17)`,
                borderColor: `${tone}59`,
                boxShadow: `0 8px 24px ${tone}14`,
            }}
        >
            <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white md:h-16 md:w-16"
                style={{ background: `linear-gradient(145deg, ${tone}, ${deep})`, boxShadow: `0 8px 18px ${tone}59` }}
            >
                <Icon size={28} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="min-w-0">
                <div
                    className="tabular-nums"
                    style={{ fontFamily: "'DM Serif Display', serif", fontSize: 'clamp(36px, 3.4vw, 48px)', color: deep, lineHeight: 1.05, letterSpacing: '-0.02em' }}
                >
                    {display}
                </div>
                <p className="m-0 mt-1.5 text-[14px] font-medium leading-snug text-slate-600 md:text-[15px]">{stat.label}</p>
            </div>
        </motion.div>
    );
}
