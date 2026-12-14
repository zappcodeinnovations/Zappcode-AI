import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { productList } from '../../data/products';
import IsoStack from './IsoStack';
import { ForecastScreen, InvoiceScreen, LeadScreen, TeamScreen } from './StackDemos';
import { Section } from './ui';
import { headline } from './styles';
import BrandName from '../BrandName';

const SECONDS = 9; // how long each product stays before the next one

// Extra panel details, in the same order as productList.
const details = [
    {
        Screen: TeamScreen,
        panel: 'bg-orange-500 text-[#07081A]',
        tags: ['Attendance', 'Leave', 'Payroll', 'Task sheets'],
        audience: 'HR teams and managers',
    },
    {
        Screen: ForecastScreen,
        panel: 'bg-blue-600 text-white',
        tags: ['Demand forecasts', 'Reorder alerts', 'What-if scenarios'],
        audience: 'Supply chain planners',
    },
    {
        Screen: InvoiceScreen,
        panel: 'bg-cyan-400 text-[#07081A]',
        tags: ['Invoicing', 'Payment risk', 'Due dates'],
        audience: 'Accounts teams',
    },
    {
        Screen: LeadScreen,
        panel: 'bg-violet-600 text-white',
        tags: ['Lead scoring', 'Follow-ups', 'Sales pipeline'],
        audience: 'Sales teams',
    },
];

export default function ProductStack() {
    // The one before stays underneath while the current one wipes over it.
    const [{ active, previous }, setShown] = useState({ active: 0, previous: 0 });
    // One count per product, so a demo that is fading out keeps what it was showing.
    const [beats, setBeats] = useState(() => productList.map(() => 0));
    const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [holding, setHolding] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    // The tour runs only while the section holds the middle of the screen.
    const arrived = useInView(stage, { margin: '-45% 0px -45% 0px' });
    const onScreen = useInView(stage);
    const moving = arrived && !paused;

    // Once it has scrolled right out of sight, go back to the first product for the next visit.
    const [visit, setVisit] = useState(0);
    const [wasOnScreen, setWasOnScreen] = useState(onScreen);
    if (onScreen !== wasOnScreen) {
        setWasOnScreen(onScreen);
        if (!onScreen) {
            setVisit(visit + 1);
            setShown({ active: 0, previous: 0 });
            setBeats(productList.map(() => 0));
        }
    }

    useEffect(() => {
        if (!moving) return;
        const timer = window.setInterval(() => setBeats((all) => all.map((b, i) => (i === active ? b + 1 : b))), 1100);
        return () => window.clearInterval(timer);
    }, [moving, active]);

    const pick = (index: number) => {
        if (index === active) return;
        setShown({ active: index, previous: active });
        setBeats((all) => all.map((b, i) => (i === index ? 0 : b)));
    };

    return (
        <Section tone="paper" id="products" className="pt-16 md:pt-20">
            <h2 className={`${headline} mb-8 text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1]`}>
                Four products, built to run your business
            </h2>

            {/* On wide screens --stage is the height both halves share, so the section fits the window. */}
            <div ref={stage} className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:[--stage:clamp(420px,calc(100svh-17rem),540px)]">
                <IsoStack names={productList.map((p) => p.name)} active={active} beat={beats[active]} onPick={pick} />

                {/* The product stays put while the pointer or keyboard focus is on its panel. */}
                <div
                    onMouseEnter={() => setHolding(true)}
                    onMouseLeave={() => setHolding(false)}
                    onFocus={() => setHolding(true)}
                    onBlur={() => setHolding(false)}
                    className={`relative flex min-w-0 flex-col overflow-hidden rounded-[28px] lg:h-(--stage) ${details[active].panel}`}
                >
                    {/* Time left on this product; reaching the end moves to the next. */}
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 z-30 block h-1 bg-black/15">
                        <span
                            key={`${visit}-${active}`}
                            className="ai-grow block h-full bg-current"
                            style={{
                                animationDuration: `${SECONDS}s`,
                                animationTimingFunction: 'linear',
                                animationPlayState: moving && !holding ? 'running' : 'paused',
                            }}
                            onAnimationEnd={() => pick((active + 1) % productList.length)}
                        />
                    </span>

                    <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        aria-label={paused ? 'Play the product tour' : 'Pause the product tour'}
                        className="absolute right-5 top-4 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-current/30 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-current md:right-8"
                    >
                        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                    </button>

                    {/* All four share one cell. Each carries its own colour, so the box is never empty mid-change. */}
                    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]">
                        {productList.map(({ name, path, description }, i) => {
                            const { Screen, tags, audience } = details[i];
                            return (
                                <div
                                    key={path}
                                    className={`flex min-h-0 flex-col px-5 py-4 [grid-area:1/1] md:px-8 ${details[i].panel} ${i === active
                                        ? `z-20 ${active === previous ? '' : active > previous ? 'ai-wipe-up' : 'ai-wipe-down'}`
                                        : i === previous ? 'z-10' : 'invisible'}`}
                                    inert={i !== active}
                                >
                                    <p className="font-mono text-[13px]">Product {i + 1} of {productList.length}</p>
                                    <h3 translate="no" className={`${headline} mt-1 text-[clamp(1.75rem,5.5svh,2.25rem)] leading-tight`}><BrandName name={name} /></h3>
                                    <p className="mt-1 text-pretty text-[15px] leading-snug">{description}</p>

                                    <div className="mt-3 min-h-0 flex-1">
                                        <Screen beat={beats[i]} />
                                    </div>

                                    {/* Dropped on small, short laptop windows to keep the demo whole. */}
                                    <ul className="mt-3 flex flex-wrap gap-2 lg:max-xl:[@media(max-height:700px)]:hidden">
                                        {tags.map((tag) => (
                                            <li key={tag} className="rounded-full bg-white px-3.5 py-1 text-[13px] text-[#07081A]">{tag}</li>
                                        ))}
                                    </ul>

                                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-current/25 pt-3">
                                        <p className="text-[14px] leading-snug">
                                            <span className="block font-mono text-[12px] opacity-80">Built for</span>
                                            {audience}
                                        </p>
                                        <Link to={path} className="rounded-full bg-white px-5 py-2.5 text-[14px] font-semibold text-[#07081A] transition-colors hover:bg-[#07081A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                                            Explore <BrandName name={name} />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Section>
    );
}
