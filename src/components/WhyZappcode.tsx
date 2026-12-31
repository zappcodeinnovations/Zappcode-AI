import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import {
    Bot, BrainCircuit, Check, Database, Gauge, LineChart, Rocket, Sparkles, Target, Users, X,
} from 'lucide-react';

// Old way on the left, Zappcode on the right. When the section arrives, a small robot crosses one
// row at a time and switches that row's answer on. Both sides stay readable the whole time.

const comparison = [
    { label: 'Speed', icon: Gauge, oldText: 'Takes days to weeks', newText: 'Instant decisions' },
    { label: 'Data', icon: Database, oldText: 'Scattered, manual', newText: 'All connected automatically' },
    { label: 'Forecasting', icon: LineChart, oldText: "Fixed, doesn't learn", newText: 'Improves every single day' },
    { label: 'Action', icon: Target, oldText: 'You figure it out', newText: 'AI suggests the next step' },
];

const points = [
    { title: 'Turns Insights into Action, Not Just Reports', desc: 'Turn insights into action with Zappcode’s AI automation, helping your team make faster decisions and stay ahead.', icon: Rocket },
    { title: 'Smarter with Every Insight', desc: 'Our AI adapts to your business, responds to change, and drives smarter decisions.', icon: BrainCircuit },
    { title: 'One Platform. Nine AI Agents.', desc: 'Nine AI agents working together to optimize supply chains and drive smarter decisions.', icon: Users },
];

const rows = comparison.length;
const CROSSING = 1100; // the robot's trip across one row

const columns = 'md:grid md:grid-cols-[minmax(0,1fr)_150px_minmax(0,1fr)] md:items-stretch';

export default function WhyZappcode() {
    const reduce = useReducedMotion() ?? false;
    const table = useRef<HTMLDivElement>(null);
    const arrived = useInView(table, { margin: '-30% 0px -30% 0px' });
    const onScreen = useInView(table);
    const [done, setDone] = useState(0); // rows the robot has finished

    // Once it has scrolled right out of sight, start from the first row on the next visit.
    const [wasOnScreen, setWasOnScreen] = useState(onScreen);
    if (onScreen !== wasOnScreen) {
        setWasOnScreen(onScreen);
        if (!onScreen) setDone(0);
    }

    useEffect(() => {
        if (!arrived || reduce || done === rows) return;
        const timer = window.setTimeout(() => setDone((n) => n + 1), CROSSING);
        return () => window.clearTimeout(timer);
    }, [arrived, reduce, done]);

    const solved = reduce ? rows : done;
    const working = arrived && solved < rows ? solved : -1;

    return (
        <section id="why-zappcode" className="bg-[#F8FAFC] py-16 md:py-20">
            <style>{`
                @keyframes why-cross { from { transform: translateX(0); } to { transform: translateX(100%); } }
                @keyframes why-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
                .why-cross { animation: why-cross ${CROSSING}ms cubic-bezier(0.77,0,0.175,1) both; }
                .why-fill { transform-origin: left; animation: why-fill ${CROSSING}ms cubic-bezier(0.77,0,0.175,1) both; }
            `}</style>

            {/* wider than the table, so the heading and each sentence under it get the room they need */}
            <div className="mx-auto mb-10 max-w-[1600px] px-4 text-center md:mb-12 md:px-6">
                <h2 className="text-balance font-display text-[clamp(1.9rem,4vw,4.25rem)] leading-[1.1] text-[#0B1030]">
                    Beyond Dashboards:<br className="lg:hidden" />{' '}
                    AI-Powered Intelligence That <span className="text-gradient-brand">Turns Insights into Action</span>
                </h2>
                <p className="mt-5 text-[16px] leading-relaxed text-slate-600 md:text-[18px]">
                    Go Beyond Data with AI-Powered Insights That Turn Business Decisions into Action.<br />{' '}
                    Zappcode Helps You Identify Opportunities, Make Smarter Moves and Automate What Comes Next.
                </p>
            </div>

            <div className="mx-auto max-w-[1100px] px-4 md:px-6">
                <div ref={table}>
                    <div aria-hidden="true" className={`${columns} mb-3 hidden text-[15px] font-bold`}>
                        <p className="px-5 text-slate-500">Traditional Tools</p>
                        <span />
                        <p className="flex items-center gap-2 px-5 text-blue-700"><Sparkles size={16} /> Zappcode AI</p>
                    </div>

                    <ul className="flex flex-col gap-3">
                        {comparison.map((row, i) => {
                            const fixed = i < solved;
                            const busy = i === working;
                            return (
                                <li key={row.label} className={`${columns} max-md:rounded-2xl max-md:border max-md:border-slate-200 max-md:bg-white max-md:p-3`}>
                                    {/* the old way */}
                                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 max-md:border-0 max-md:p-1">
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                            <row.icon size={21} aria-hidden="true" />
                                        </span>
                                        <p className="min-w-0">
                                            <span className="block text-[15.5px] font-bold text-[#0B1030]">{row.label}</span>
                                            <span className="flex items-center gap-1.5 text-[15px] text-slate-500">
                                                <X size={14} strokeWidth={3} aria-label="Traditional tools:" className="shrink-0 text-slate-400" />
                                                {row.oldText}
                                            </span>
                                        </p>
                                    </div>

                                    {/* the robot's way across */}
                                    <div aria-hidden="true" className="relative mx-2 flex items-center max-md:hidden">
                                        <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-200" />
                                        {(fixed || busy) && <span className={`${busy ? 'why-fill' : ''} absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-blue-600`} />}
                                        <span className={`absolute right-0 h-2.5 w-2.5 rotate-45 border-r-2 border-t-2 ${fixed ? 'border-blue-600' : 'border-slate-300'}`} />
                                        {busy && (
                                            // a full-width carrier, so the robot can ride from one end to the other
                                            <span className="why-cross absolute inset-y-0 left-0 flex w-[calc(100%-40px)] items-center">
                                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand text-white shadow-lg">
                                                    <Bot size={21} />
                                                </span>
                                            </span>
                                        )}
                                    </div>

                                    {/* the Zappcode way */}
                                    <div className={`flex items-center gap-4 rounded-2xl border px-5 py-4 transition-[background-color,border-color] duration-300 max-md:mt-2 ${fixed ? 'border-blue-600/30 bg-blue-50' : 'border-slate-200 bg-white'}`}>
                                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${fixed ? 'scale-100 bg-gradient-brand text-white' : 'scale-90 bg-slate-100 text-slate-400'}`}>
                                            <Check size={22} strokeWidth={3} aria-label="Zappcode AI:" />
                                        </span>
                                        <p className={`text-[16.5px] font-bold transition-colors duration-300 ${fixed ? 'text-[#0B1030]' : 'text-slate-500'}`}>{row.newText}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <ul className="mt-12 grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-3 md:gap-10">
                    {points.map(({ title, desc, icon: Icon }) => (
                        <li key={title}>
                            <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-white">
                                <Icon size={24} />
                            </span>
                            <h3 className="mb-2 mt-4 text-balance font-display text-[1.6rem] leading-tight text-[#0B1030]">{title}</h3>
                            <p className="text-pretty text-[15px] leading-relaxed text-slate-600">{desc}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
