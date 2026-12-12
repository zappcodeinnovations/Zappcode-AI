import { useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronRight, Pause, Play } from 'lucide-react';
import { modules } from '../../data/zemsContent';
import { AttendanceScreen, ExpensesScreen, HrDashboardScreen, LeaveScreen, NotificationsScreen, PointScreen, ProjectsScreen, RecruitmentScreen, TaskSheetScreen, TicketsScreen } from './FeatureScreens';
import { pointViews } from './featureViews';

// Every feature module, one at a time. It tours by itself until the visitor picks one.

const tones = ['#2563EB'];
const SECONDS = 7;
// a picture of the app beside the list, for the features that have one
const screens: Record<string, ReactNode> = {
    attendance: <AttendanceScreen />,
    leave: <LeaveScreen />,
    'task-sheet': <TaskSheetScreen />,
    expenses: <ExpensesScreen />,
    performance: <ProjectsScreen />,
    'z-tickets': <TicketsScreen />,
    communication: <NotificationsScreen />,
    reports: <HrDashboardScreen />,
    lifecycle: <RecruitmentScreen />,
};

// Shrinks its content just enough to show all of it in the room it has, instead of cutting it off.
function Fit({ children, className = '' }: { children: ReactNode; className?: string }) {
    const frame = useRef<HTMLDivElement>(null);
    const body = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const outer = frame.current;
        const inner = body.current;
        if (!outer || !inner) return;
        const fit = () => {
            inner.style.zoom = '1';
            inner.style.minHeight = '';
            const room = outer.clientHeight;
            const zoom = Math.min(1, room / inner.offsetHeight);
            inner.style.zoom = String(zoom);
            inner.style.minHeight = `${Math.floor(room / zoom)}px`;
        };
        const resized = new ResizeObserver(fit);
        resized.observe(outer);
        const changed = new MutationObserver(fit);
        changed.observe(inner, { childList: true, subtree: true, characterData: true });
        void document.fonts.ready.then(fit);
        return () => { resized.disconnect(); changed.disconnect(); };
    }, []);

    return (
        <div ref={frame} className={`min-h-0 min-w-0 overflow-hidden ${className}`}>
            <div ref={body} className="grid grid-cols-1">{children}</div>
        </div>
    );
}

export default function FeatureExplorer() {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.4 });
    const reduced = useReducedMotion();
    const [active, setActive] = useState(0);
    const [touring, setTouring] = useState(true);
    const [reading, setReading] = useState(false);
    // the points are tucked away until "N things it does" is clicked
    const [open, setOpen] = useState(false);
    // the point that was clicked; none shows the whole screen
    const [point, setPoint] = useState<number | null>(null);

    const show = (next: number) => { setActive(next); setOpen(false); setPoint(null); };
    const toggle = () => { setOpen((v) => !v); setPoint(null); setTouring(false); };
    const pick = (next: number | null, id: string) => {
        setPoint(next);
        if (next === null) return;
        setTouring(false);
        // on a narrow screen the preview sits under the list, so bring it into view
        if (window.matchMedia('(max-width: 1023px)').matches) {
            requestAnimationFrame(() => document.getElementById(`${id}-point`)?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }));
        }
    };

    return (
        <div ref={ref} className="grid gap-5 lg:grid-cols-[320px_1fr] lg:gap-8">
            <div role="group" aria-label="Features" className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-2">
                {modules.map(({ id, icon: Icon, title }, i) => {
                    const on = i === active;
                    const tone = tones[i % tones.length];
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => { show(i); setTouring(false); }}
                            aria-pressed={on}
                            className={`relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl border-2 px-3 py-1.5 text-left text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:py-[clamp(4px,1.1svh,8px)] ${on ? 'z-10 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'}`}
                            style={on ? { borderColor: tone, background: tone } : undefined}
                        >
                            <span
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2"
                                style={on ? { borderColor: '#fff', color: '#fff' } : { borderColor: `${tone}66`, color: tone }}
                            >
                                <Icon size={15} aria-hidden="true" />
                            </span>
                            {title}
                            {on && touring && !reduced && (
                                <span
                                    aria-hidden="true"
                                    className="ai-grow absolute inset-x-0 bottom-0 h-[3px] bg-white/80"
                                    style={{ animationDuration: `${SECONDS}s`, animationTimingFunction: 'linear', animationPlayState: inView && !reading ? 'running' : 'paused' }}
                                    onAnimationEnd={() => show((active + 1) % modules.length)}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* As tall as the list beside it: the panels sit on top of one another and scroll inside if they must. */}
            <div className="relative min-w-0" onPointerEnter={() => setReading(true)} onPointerLeave={() => setReading(false)}>
                <div className="grid grid-cols-1 lg:absolute lg:inset-0 lg:grid-rows-[minmax(0,1fr)]">
                    {modules.map(({ id, icon: Icon, title, points }, i) => {
                        const on = i === active;
                        const tone = tones[i % tones.length];
                        const listed = (on && open) || !screens[id];
                        const chosen = on && point !== null ? points[point] : undefined;
                        return (
                            <article
                                key={id}
                                id={id}
                                className={`col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-white transition-opacity duration-300 motion-reduce:transition-none ${on ? 'opacity-100' : 'invisible opacity-0'}`}
                                style={{ borderColor: tone }}
                            >
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-1.5 pl-5 pr-16 text-white md:pl-6" style={{ background: tone }}>
                                    <Icon size={28} strokeWidth={1.75} aria-hidden="true" />
                                    <h3 className="min-w-0 flex-1 font-display text-[clamp(1.3rem,2vw,1.8rem)] leading-tight">{title}</h3>
                                    <span className="max-sm:basis-full">
                                        <button
                                            type="button"
                                            onClick={() => toggle()}
                                            aria-expanded={listed}
                                            aria-controls={`${id}-points`}
                                            className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-white px-3 py-1 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${listed ? 'bg-white text-blue-700' : 'text-white hover:bg-white/15'}`}
                                        >
                                            {points.length} things it does
                                            <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${listed ? 'rotate-180' : ''}`} />
                                        </button>
                                    </span>
                                </div>
                                <div className={`grid min-h-0 flex-1 grid-cols-1 gap-2.5 p-2.5 lg:grid-rows-[minmax(0,1fr)] ${listed ? 'lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.7fr)]' : ''}`}>
                                    <Fit className={listed ? '' : 'hidden'}>
                                        <ul id={`${id}-points`} className="grid content-start gap-1.5">
                                            {points.map(([term, detail], n) => {
                                                const picked = on && point === n;
                                                return (
                                                    <li key={term}>
                                                        <button
                                                            type="button"
                                                            onClick={() => pick(picked ? null : n, id)}
                                                            aria-pressed={picked}
                                                            className={`flex w-full cursor-pointer items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-sky-400 ${picked ? 'border-blue-600 bg-blue-600 text-white' : 'border-blue-200 bg-white text-slate-900 hover:border-blue-600 hover:bg-blue-50'}`}
                                                        >
                                                            <span className="min-w-0 flex-1">
                                                                <span className="block text-[13px] font-semibold leading-snug">{term}</span>
                                                                <span className={`block text-pretty text-[11px] leading-[1.3] ${picked ? 'text-blue-50' : 'text-slate-600'}`}>{detail}</span>
                                                            </span>
                                                            <ChevronRight size={15} aria-hidden="true" className={`shrink-0 ${picked ? 'text-white' : 'text-blue-600'}`} />
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </Fit>
                                    {/* The whole screen stays underneath, so what was filtered or ticked in it is kept. */}
                                    {screens[id] && (
                                        <div className="grid min-h-0 min-w-0 grid-cols-1 lg:grid-rows-[minmax(0,1fr)]">
                                            <Fit className={`col-start-1 row-start-1 ${chosen ? 'invisible' : ''}`}>{screens[id]}</Fit>
                                            {chosen && (
                                                <div id={`${id}-point`} className="col-start-1 row-start-1 grid min-h-0 min-w-0 scroll-mb-4 scroll-mt-24 lg:grid-rows-[minmax(0,1fr)]">
                                                    <Fit>
                                                        <PointScreen crumb={`ZEMS › ${title} › ${chosen[0]}`} title={chosen[0]} view={pointViews[id][chosen[0]]} onBack={() => setPoint(null)} />
                                                    </Fit>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
                {!reduced && (
                    <button
                        type="button"
                        onClick={() => setTouring((v) => !v)}
                        aria-label={touring ? 'Pause the feature tour' : 'Play the feature tour'}
                        className="absolute right-3 top-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-white bg-transparent text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        {touring ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                    </button>
                )}
            </div>
        </div>
    );
}
