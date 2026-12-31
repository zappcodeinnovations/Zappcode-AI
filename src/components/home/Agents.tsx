import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import {
    AlertTriangle, BarChart3, Cpu, DollarSign, Eye, GitBranch, Megaphone, Pause, Play, Radio, TrendingUp, Volume2, VolumeX, X,
} from 'lucide-react';
import agentVideo from '../../assets/ai-agent.mp4';
import AgentClock, { TICKS_PER_AGENT } from './AgentClock';
import RobotClock from './RobotClock';
import { startClockSound, stopClockSound } from './clockSound';
import { Section } from './ui';
import { buttons, h2, headline } from './styles';

const agents = [
    { name: 'Forecast', icon: TrendingUp, role: 'Predictive modeller', desc: 'Generates rolling demand forecasts with confidence intervals using time-series ML and seasonality analysis.' },
    { name: 'Deviation', icon: AlertTriangle, role: 'Real-time alerts', desc: 'Monitors actuals against forecast 24/7, firing alerts the moment demand deviates and tracing the root cause.' },
    { name: 'Market Signal', icon: Radio, role: 'External data', desc: 'Reads economic indicators, social trends and news sentiment to surface early demand signals.' },
    { name: 'Competitor', icon: Eye, role: 'Competitive intel', desc: 'Tracks competitor pricing, stock availability and promotions across channels in real time.' },
    { name: 'Pricing', icon: DollarSign, role: 'Dynamic pricing', desc: 'Recommends price points that balance elasticity, margins and competitive position.' },
    { name: 'Promotion', icon: Megaphone, role: 'ROI tracking', desc: 'Simulates uplift, cannibalisation and ROI before launch, then tracks the actuals live.' },
    { name: 'Scenario', icon: GitBranch, role: 'What-if modelling', desc: 'Builds what-if scenarios such as supply disruptions or price changes, and compares outcomes instantly.' },
    { name: 'Executive Insight', icon: BarChart3, role: 'Leadership briefings', desc: 'Combines data from all agents into executive briefings and KPI dashboards.' },
    { name: 'ERP Action', icon: Cpu, role: 'Auto-execution', desc: 'Turns AI recommendations into ERP transactions such as purchase orders and stock transfers.' },
];

const benefits = [
    ['Spot Demand Risks Before They Escalate', 'Identify demand fluctuations early and make proactive decisions to prevent costly disruptions.'],
    ['Make Smarter, Faster Decisions with AI', 'Make confident, data-driven decisions with AI-powered insights and actionable recommendations as soon as business conditions change.'],
    ['Reduce Waste. Improve Profitability.', 'Optimize inventory, reduce excess stock and prevent costly shortages to protect profit margins.'],
];

const total = agents.length * TICKS_PER_AGENT;
const wrap = (tick: number) => ((tick % total) + total) % total;

export default function Agents() {
    const [tick, setTick] = useState(0); // seconds on the clock
    const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [holding, setHolding] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [sound, setSound] = useState(true);
    const [armed, setArmed] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const inView = useInView(stage, { amount: 0.3 });
    const [awake, setAwake] = useState(() => document.visibilityState === 'visible' && document.hasFocus());
    const running = inView && awake && !paused && !holding && !playing;
    const active = Math.floor(wrap(tick) / TICKS_PER_AGENT);

    useEffect(() => {
        if (!running) return;
        const timer = window.setInterval(() => setTick((t) => t + 1), 1000);
        return () => window.clearInterval(timer);
    }, [running]);

    // The recorded ticking plays while the clock runs. It waits for the visitor's first click, tap
    // or key press (browsers keep pages silent until then), and stays silent in another tab or window.
    useEffect(() => {
        const arm = () => setArmed(true);
        const events = ['pointerdown', 'keydown', 'touchend'] as const;
        events.forEach((name) => window.addEventListener(name, arm, { once: true, passive: true }));
        return () => events.forEach((name) => window.removeEventListener(name, arm));
    }, []);
    useEffect(() => {
        const sync = () => setAwake(document.visibilityState === 'visible' && document.hasFocus());
        document.addEventListener('visibilitychange', sync);
        window.addEventListener('blur', sync);
        window.addEventListener('focus', sync);
        return () => {
            document.removeEventListener('visibilitychange', sync);
            window.removeEventListener('blur', sync);
            window.removeEventListener('focus', sync);
        };
    }, []);
    useEffect(() => {
        if (running && sound && armed) startClockSound();
        else stopClockSound();
        return stopClockSound;
    }, [running, sound, armed]);

    // Swing the hand to an agent the shorter way round.
    const pick = (index: number) => setTick((t) => {
        let move = index * TICKS_PER_AGENT - wrap(t);
        if (move > total / 2) move -= total;
        if (move < -total / 2) move += total;
        return t + move;
    });

    return (
        <Section tone="paper" id="solution" className="pt-8 md:pt-10">
            {/* Phones and tablets: heading, clock, details. Wide screens: text left, clock right. */}
            <div ref={stage} id="agents" className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:content-center lg:gap-x-14 lg:gap-y-8">
                <div className="lg:self-end">
                    <h2 className={h2}>One Intelligent AI Team. Nine Specialized Agents.</h2>
                    <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-slate-600">
                        Nine specialized AI agents work together to analyze supply chain data, deliver actionable insights and
                        help your business make faster, smarter decisions.
                    </p>
                </div>

                <div className="self-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
                    <RobotClock moving={inView && !paused && !playing}>
                        <AgentClock agents={agents} tick={tick} active={active} onPick={pick} onHold={setHolding} />
                    </RobotClock>
                </div>

                <div className="lg:self-start">
                    {/* All nine share one cell, so the text cross-fades without the page moving.
                        Announced only when the visitor is in control, not on every automatic change. */}
                    <div aria-live={running ? 'off' : 'polite'} className="grid border-t border-[#0B1030]/15 pt-6">
                        {agents.map((agent, i) => (
                            <div
                                key={agent.name}
                                className={`[grid-area:1/1] transition-[opacity,translate,visibility] ease-out motion-reduce:transition-none ${i === active
                                    ? 'visible translate-y-0 opacity-100 delay-150 duration-700'
                                    : 'invisible -translate-y-2 opacity-0 duration-300'}`}
                            >
                                <p className="text-[15px] font-medium text-cyan-700">{agent.role}</p>
                                <h3 className={`${headline} mt-2 text-3xl md:text-4xl`}>{agent.name} Agent</h3>
                                <p className="mt-3 max-w-xl text-pretty text-lg leading-relaxed text-slate-600">{agent.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/agents" className={buttons.orange}>Explore AI Agents</Link>
                        <button type="button" onClick={() => { setPlaying(true); dialog.current?.showModal(); }} className={`${buttons.ghostLight} cursor-pointer gap-2`}>
                            <Play size={16} aria-hidden="true" /> Watch Video
                        </button>
                        <button
                            type="button"
                            onClick={() => setPaused((p) => !p)}
                            aria-label={paused ? 'Start the agent clock' : 'Pause the agent clock'}
                            className={`${buttons.ghostLight} cursor-pointer px-4!`}
                        >
                            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => setSound((on) => !on)}
                            aria-pressed={sound}
                            aria-label={sound ? 'Mute the clock ticking' : 'Turn on the clock ticking'}
                            className={`${buttons.ghostLight} cursor-pointer px-4!`}
                        >
                            {sound ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </div>

            <ul className="mt-20 grid border-t border-[#0B1030]/10 md:grid-cols-3">
                {benefits.map(([title, desc]) => (
                    <li key={title} className="border-b border-[#0B1030]/10 py-8 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0">
                        <h3 className="mb-3 text-xl font-semibold">{title}</h3>
                        <p className="leading-relaxed text-slate-500">{desc}</p>
                    </li>
                ))}
            </ul>

            {/* Native dialog: traps focus and closes on Escape by itself. */}
            <dialog
                ref={dialog}
                aria-label="AI agents video"
                onClose={() => setPlaying(false)}
                onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
                className="m-auto w-[min(1000px,92vw)] bg-black p-0 backdrop:bg-[#07081A]/90"
            >
                <div className="flex justify-end">
                    <button type="button" onClick={() => dialog.current?.close()} aria-label="Close video" className="flex h-11 w-11 cursor-pointer items-center justify-center text-white hover:bg-white/10">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                {playing && <video src={agentVideo} className="max-h-[80vh] w-full object-contain" autoPlay controls playsInline />}
            </dialog>
        </Section>
    );
}
