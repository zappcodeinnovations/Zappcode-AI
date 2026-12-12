import { motion, MotionConfig } from 'framer-motion';
import {
    Gauge, Database, LineChart, Target,
    Rocket, BrainCircuit, Users,
    Zap, Network, TrendingUp, Navigation, Sparkles, X,
} from 'lucide-react';

const comparison = [
    { label: 'Speed', icon: Gauge, oldText: 'Takes days to weeks', newText: 'Instant decisions', newIcon: Zap, tone: '#EA580C' },
    { label: 'Data', icon: Database, oldText: 'Scattered, manual', newText: 'All connected automatically', newIcon: Network, tone: '#DB2777' },
    { label: 'Forecasting', icon: LineChart, oldText: "Fixed, doesn't learn", newText: 'Improves every single day', newIcon: TrendingUp, tone: '#2563EB' },
    { label: 'Action', icon: Target, oldText: 'You figure it out', newText: 'AI suggests the next step', newIcon: Navigation, tone: '#7C3AED' },
];

const cards = [
    {
        title: 'Takes Action, Not Just Reports',
        desc: 'From insight to execution — Zappcode acts on your behalf so your team always stays ahead.',
        icon: Rocket,
        tone: '#F97316',
    },
    {
        title: 'Gets Smarter Over Time',
        desc: 'Our AI learns your business, adapts to change, and keeps improving with every decision.',
        icon: BrainCircuit,
        tone: '#A855F7',
    },
    {
        title: 'One Team, Nine Experts',
        desc: 'Nine specialized AI agents work together like a high-performing team dedicated to your success.',
        icon: Users,
        tone: '#3B82F6',
    },
];

const brand = 'bg-linear-to-r from-orange-500 via-purple-500 to-blue-500';

export default function WhyZappcode() {
    return (
        <MotionConfig reducedMotion="user">
            <section
                id="why-zappcode"
                className="relative overflow-hidden bg-[#F8FAFC] bg-[radial-gradient(40rem_30rem_at_0%_20%,rgba(249,115,22,0.07),transparent),radial-gradient(44rem_32rem_at_100%_70%,rgba(59,130,246,0.09),transparent)] py-16 md:py-20"
            >
                {/* wider than the table, so the heading and the line under it can each stay on one line */}
                <div className="mx-auto mb-10 max-w-[1600px] px-4 text-center md:mb-12 md:px-6">
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-1.5 text-[13px] font-bold text-blue-600 shadow-sm">
                        <Sparkles size={14} aria-hidden="true" /> Why Zappcode
                    </p>
                    <h2 className="text-balance font-display text-[clamp(1.9rem,4vw,4.25rem)] leading-[1.1] text-slate-900">
                        More Than a Dashboard,<br className="lg:hidden" />{' '}
                        A Team That <span className={`${brand} bg-clip-text text-transparent`}>Takes Action</span>
                    </h2>
                    <p className="mt-5 text-[16px] leading-relaxed text-slate-500 md:text-[18px]">
                        Most tools just show you numbers.<br className="lg:hidden" />{' '}
                        Zappcode tells you what to do next &mdash; and does it for you.
                    </p>
                </div>

                <div className="mx-auto max-w-[1100px] px-4 md:px-6">
                    {/* Side by side. On small screens each row becomes its own card. */}
                    <div className="md:rounded-[30px] md:border md:border-slate-200/70 md:bg-white md:p-5 md:shadow-[0_24px_60px_rgba(15,23,42,0.07)]">
                        <table className="w-full border-separate border-spacing-0 text-left max-md:block">
                            <caption className="sr-only">Traditional tools compared with Zappcode AI</caption>
                            <thead className="max-md:sr-only">
                                <tr>
                                    <td className="w-[24%]" />
                                    <th scope="col" className="w-[33%] px-6 py-4 text-[15px] font-bold text-slate-500">Traditional Tools</th>
                                    <th scope="col" className={`${brand} rounded-t-[22px] px-6 py-4 text-[16px] font-bold text-white`}>
                                        <span className="flex items-center gap-2"><Sparkles size={17} aria-hidden="true" /> Zappcode AI</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="max-md:block max-md:space-y-4">
                                {comparison.map((row, i) => {
                                    const last = i === comparison.length - 1;
                                    return (
                                        <tr key={row.label} className="group max-md:block max-md:rounded-[22px] max-md:border max-md:border-slate-200 max-md:bg-white max-md:p-4 max-md:shadow-sm">
                                            <th scope="row" className="border-t border-slate-100 px-3 py-4 max-md:block max-md:border-0 max-md:p-0 max-md:pb-3">
                                                <span className="flex items-center gap-3">
                                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" style={{ background: `${row.tone}14`, color: row.tone }}>
                                                        <row.icon size={21} aria-hidden="true" />
                                                    </span>
                                                    <span className="text-[15.5px] font-bold text-slate-900">{row.label}</span>
                                                </span>
                                            </th>
                                            <td className="border-t border-slate-100 px-6 py-4 transition-colors group-hover:bg-slate-50 max-md:block max-md:border-0 max-md:p-0 max-md:pb-3">
                                                <span className="flex items-center gap-3 text-[15px] text-slate-500">
                                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                        <X size={14} strokeWidth={3} aria-hidden="true" />
                                                    </span>
                                                    {row.oldText}
                                                </span>
                                            </td>
                                            <td className={`border-x-2 border-t border-x-purple-200 border-t-purple-100 bg-[#FBFAFF] px-4 py-3 transition-colors group-hover:bg-[#F5F1FF] max-md:block max-md:rounded-2xl max-md:border-0 max-md:p-3 ${last ? 'rounded-b-[22px] border-b-2 border-b-purple-200' : ''}`}>
                                                <motion.span
                                                    initial={{ opacity: 0, x: -24 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    viewport={{ once: true, amount: 0.8 }}
                                                    transition={{ duration: 0.5, delay: 0.15 + i * 0.12, ease: [0.23, 1, 0.32, 1] }}
                                                    className="flex items-center gap-3 text-[16px] font-bold text-slate-900"
                                                >
                                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: row.tone, boxShadow: `0 8px 18px ${row.tone}55` }}>
                                                        <row.newIcon size={19} strokeWidth={2.4} aria-hidden="true" />
                                                    </span>
                                                    {row.newText}
                                                </motion.span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <ul className="mt-10 grid gap-5 md:mt-12 md:grid-cols-3 md:gap-6">
                        {cards.map((card, i) => (
                            <motion.li
                                key={card.title}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: i * 0.12 }}
                                className="flex"
                            >
                                <div
                                    className="group relative flex-1 overflow-hidden rounded-[26px] border-2 p-7 transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_44px_rgba(15,23,42,0.12)]"
                                    style={{ borderColor: `${card.tone}33`, background: `linear-gradient(160deg, #fff 45%, ${card.tone}17)` }}
                                >
                                    {/* the same icon, large and faint, in the corner */}
                                    <card.icon aria-hidden="true" size={132} strokeWidth={1} className="pointer-events-none absolute -bottom-6 -right-5 opacity-10 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" style={{ color: card.tone }} />
                                    <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-white" style={{ background: card.tone, boxShadow: `0 12px 24px ${card.tone}59` }}>
                                        <card.icon size={26} aria-hidden="true" />
                                    </span>
                                    <h3 className="mb-2 text-balance font-display text-[1.5rem] leading-tight text-slate-900">{card.title}</h3>
                                    <p className="relative text-pretty text-[14.5px] leading-relaxed text-slate-600">{card.desc}</p>
                                </div>
                            </motion.li>
                        ))}
                    </ul>
                </div>
            </section>
        </MotionConfig>
    );
}
