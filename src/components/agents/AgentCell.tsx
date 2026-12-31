import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView, useReducedMotion } from 'framer-motion';
import { AlertTriangle, BarChart3, Cpu, DollarSign, Eye, GitBranch, Megaphone, Pause, Play, Radio, TrendingUp } from 'lucide-react';
import { agents } from '../AgentScrollSection';
import { primaryButton } from '../ProductSections';
import AgentRail from './AgentRail';
import AgentScreen from './AgentScreens';
import RobotArm from './RobotArm';
import { DWELL, GRAB, STAGE, moduleAt } from './cell';

// The robot cell. The arm carries each agent's output to the next one; picking a module sends it
// there and ends the automatic run. The bay underneath shows the agent being served.

const crew = [
    { name: 'Market Signal Agent', short: 'Market Signal', icon: Radio, passes: 'outside signals' },
    { name: 'Competitor Agent', short: 'Competitor', icon: Eye, passes: 'rival prices and stock' },
    { name: 'Deviation Agent', short: 'Deviation', icon: AlertTriangle, passes: 'demand anomalies' },
    { name: 'Forecast Agent', short: 'Forecast', icon: TrendingUp, passes: 'a 30-day forecast' },
    { name: 'Pricing Agent', short: 'Pricing', icon: DollarSign, passes: 'a recommended price' },
    { name: 'Promotion Agent', short: 'Promotion', icon: Megaphone, passes: 'the expected promo lift' },
    { name: 'Scenario Agent', short: 'Scenario', icon: GitBranch, passes: 'risk scenarios' },
    { name: 'Executive Insight Agent', short: 'Executive Insight', icon: BarChart3, passes: 'an approved decision' },
    { name: 'ERP Action Agent', short: 'ERP Action', icon: Cpu, passes: 'the order result' },
];

const total = crew.length;

export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600';
export const press = 'transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]';
export const display = 'font-display'; // the heading face of the product pages

export default function AgentCell() {
    const reduce = useReducedMotion() ?? false;
    const [at, setAt] = useState(0); // the agent being served
    const [goal, setGoal] = useState(0); // where the arm is heading
    const [carrying, setCarrying] = useState(false);
    const [playing, setPlaying] = useState(true);
    const [byKey, setByKey] = useState(false);
    const [order, setOrder] = useState(0); // sends the arm to `goal` again
    const stage = useRef<HTMLDivElement>(null);
    const bay = useRef<HTMLElement>(null);
    const inView = useInView(stage, { amount: 0.5 });
    const running = inView && playing && !reduce;

    // Scan the current module, take its output, carry it to the next one.
    useEffect(() => {
        if (!running || at !== goal) return;
        const take = window.setTimeout(() => setCarrying(true), DWELL);
        const carry = window.setTimeout(() => { setByKey(false); setGoal((at + 1) % total); }, DWELL + GRAB);
        return () => { window.clearTimeout(take); window.clearTimeout(carry); };
    }, [running, at, goal]);

    const arrived = useCallback((index: number) => {
        setAt(index);
        setCarrying(false);
    }, []);

    const pick = (index: number, keyboard: boolean) => {
        setPlaying(false);
        setByKey(keyboard);
        setCarrying(false);
        setAt(index);
        setGoal(index);
        setOrder((n) => n + 1);
    };

    // The visitor has the arm: the automatic run waits until it is asked for again.
    const grabbed = useCallback(() => { setPlaying(false); setByKey(false); setCarrying(false); }, []);
    const dropped = (index: number | null) => {
        if (index === null) return; // stays where it was put
        setAt(index);
        setGoal(index);
        setOrder((n) => n + 1);
    };
    const toggleRun = () => {
        if (!playing) {
            setByKey(false);
            setGoal(at);
            setOrder((n) => n + 1);
        }
        setPlaying(!playing);
    };

    const agent = crew[at];
    const next = crew[(at + 1) % total];

    return (
        <>
            <style>{`
                @keyframes bay-scan { from { clip-path: inset(-80px -80px 100% -80px); } to { clip-path: inset(-80px); } }
                @keyframes bay-beam { from { transform: translateY(0); opacity: 1; } 90% { opacity: 1; } to { transform: translateY(100%); opacity: 0; } }
                .bay-scan { animation: bay-scan 550ms cubic-bezier(0.77,0,0.175,1) both; }
                .bay-beam { animation: bay-beam 550ms cubic-bezier(0.77,0,0.175,1) both; }
                @media (prefers-reduced-motion: reduce) { .bay-scan, .bay-beam { animation: none; } .bay-beam { opacity: 0; } }
            `}</style>

            <section className="relative overflow-hidden px-5 pb-12 pt-24 md:px-10">
                {/* faint floor grid of the cell */}
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#E2E8F0_1px,transparent_1px),linear-gradient(90deg,#E2E8F0_1px,transparent_1px)] bg-[size:48px_48px] opacity-60 [mask-image:radial-gradient(ellipse_at_70%_55%,black,transparent_72%)]" />

                <div className="relative mx-auto grid min-h-[calc(100svh-144px)] max-w-[1360px] items-center gap-8 lg:grid-cols-[0.78fr_1.22fr]">
                    <div>
                        <h1 className={`${display} text-balance text-[clamp(2.4rem,4.4vw,4.25rem)] leading-[1.04]`}>
                            Nine AI Agents to Power <span className="text-gradient-brand">Smarter Demand Planning.</span>
                        </h1>
                        <p className="mt-5 max-w-md text-pretty text-[17px] leading-relaxed text-slate-600">
                            Each AI agent handles a specific task and seamlessly passes its results to the next, connecting everything from initial market signals to ERP order processing. Drag the robot&rsquo;s hand to explore the workflow.
                        </p>

                        <dl aria-live={running ? 'off' : 'polite'} className="mt-8 max-w-md border-l-2 border-blue-600 pl-5">
                            <dt className="text-[13px] text-slate-500">Working now</dt>
                            <dd className={`${display} text-[26px] leading-tight`}>{agent.name}</dd>
                            <dt className="mt-3 text-[13px] text-slate-500">Hands to {next.short}</dt>
                            <dd className="text-[16px] font-semibold text-blue-600 first-letter:uppercase">{agent.passes}</dd>
                        </dl>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link to="/book-demo" className={`${primaryButton} items-center`}>Book a Demo</Link>
                            {!reduce && (
                                <button type="button" onClick={toggleRun} className={`${press} ${focusRing} inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-[#0B1030]/20 px-6 text-[15px] font-bold hover:bg-[#0B1030]/5`}>
                                    {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
                                    {/* as wide as the longer label, so a change of label never moves the stage */}
                                    <span className="grid text-left">
                                        <span className={`[grid-area:1/1] ${playing ? '' : 'invisible'}`}>Pause the robot</span>
                                        <span className={`[grid-area:1/1] ${playing ? 'invisible' : ''}`}>Run the robot</span>
                                    </span>
                                </button>
                            )}
                        </div>
                    </div>

                    <div ref={stage} className="relative mx-auto w-full max-w-[min(100%,calc((100svh-110px)*1.25))]" style={{ aspectRatio: `${STAGE.width} / ${STAGE.height}` }}>
                        <svg viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
                            {/* the data path the modules sit on */}
                            <path d="M90.9,482.8 A320,320 0 1 1 709.1,482.8" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="3 9" />
                        </svg>

                        {crew.map((member, i) => {
                            const { x, y } = moduleAt(i);
                            const on = i === at;
                            const Icon = member.icon;
                            return (
                                <button
                                    key={member.name}
                                    type="button"
                                    aria-pressed={on}
                                    aria-label={member.name}
                                    onClick={(e) => pick(i, e.detail === 0)}
                                    className={`${focusRing} group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl md:h-14 md:w-14`}
                                    style={{ left: `${(x / STAGE.width) * 100}%`, top: `${(y / STAGE.height) * 100}%` }}
                                >
                                    {on && <span aria-hidden="true" className="absolute -inset-2 animate-spin rounded-full border-2 border-dashed border-blue-600 [animation-duration:7s] motion-reduce:animate-none" />}
                                    <span aria-hidden="true" className={`flex h-full w-full items-center justify-center rounded-xl border transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:border-blue-600 group-active:scale-95 ${on ? 'border-transparent bg-gradient-brand text-white shadow-[0_0_28px_rgba(37,99,235,0.45)]' : 'border-slate-200 bg-white text-[#0B1030] shadow-md'}`}>
                                        <Icon size={22} />
                                    </span>
                                    <span aria-hidden="true" className={`absolute hidden whitespace-nowrap text-[14px] font-semibold transition-colors duration-200 md:block ${on ? 'text-blue-700' : 'text-slate-600'} ${i === 0 || i === total - 1 ? 'top-full mt-3' : 'bottom-full mb-3'}`}>
                                        {member.short}
                                    </span>
                                </button>
                            );
                        })}

                        <RobotArm goal={goal} order={order} count={total} carrying={carrying} instant={byKey || reduce} onArrive={arrived} onGrab={grabbed} onReach={setAt} onDrop={dropped} />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => bay.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })}
                    className={`${focusRing} relative mx-auto block min-h-11 cursor-pointer text-[14px] font-semibold text-slate-600 underline underline-offset-4 hover:text-[#0B1030]`}
                >
                    See what {agent.short} does
                </button>
            </section>

            {/* The bay: all nine share one cell, so the page height holds while they swap. */}
            <section ref={bay} className="scroll-mt-4 border-y border-slate-200 bg-[#F8FAFC] px-5 py-12 md:px-10">
                <h2 className="sr-only">What each agent does</h2>
                <AgentRail crew={crew} at={at} instant={byKey || reduce} onPick={pick} />
                <div className="mx-auto grid max-w-[1360px]">
                    {crew.map((member, i) => {
                        const full = agents.find((a) => a.name === member.name)!;
                        const on = i === at;
                        return (
                            <div key={member.name} className={`relative [grid-area:1/1] ${on ? 'visible' : 'invisible'}`}>
                                <div className={`grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14 ${on ? 'bay-scan' : ''}`}>
                                    <div>
                                        <p className="text-[14px] text-slate-500">Agent {i + 1} of {total}, {full.tag.toLowerCase()}</p>
                                        <h3 className={`${display} mt-2 text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.08]`}>{member.name}</h3>
                                        <ul className="mt-6 flex flex-col gap-3">
                                            {full.bullets.map((bullet) => (
                                                <li key={bullet} className="flex items-start gap-3 text-[16px] leading-relaxed text-slate-600">
                                                    <span aria-hidden="true" className="mt-[9px] h-2 w-2 shrink-0 rotate-45 bg-orange-500" />
                                                    {bullet}
                                                </li>
                                            ))}
                                        </ul>
                                        <ul className="mt-7 flex flex-wrap gap-2">
                                            {full.metrics.map((metric) => (
                                                <li key={metric} className="rounded-full border border-blue-600/25 bg-blue-50 px-4 py-2 text-[14px] font-semibold text-blue-700">{metric}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <AgentScreen agent={member.name} />
                                </div>
                                {on && <span aria-hidden="true" className="bay-beam pointer-events-none absolute inset-0 border-t-2 border-blue-600" />}
                            </div>
                        );
                    })}
                </div>
            </section>
        </>
    );
}
