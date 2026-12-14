import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { agents } from '../AgentScrollSection';
import AgentScreen from './AgentScreens';
import { LOOP, MAP, lines, positionAt, stations, stops, stretch } from './line';

// The interactive line map: a train runs from station to station and the board under it shows
// the agent it has stopped at. Picking a station sends the train there and ends the automatic ride.

const DWELL = 4500;
const total = stations.length;
const WIDE = '(min-width: 1024px)';

function useWide() {
    return useSyncExternalStore(
        (changed) => {
            const query = window.matchMedia(WIDE);
            query.addEventListener('change', changed);
            return () => query.removeEventListener('change', changed);
        },
        () => window.matchMedia(WIDE).matches,
    );
}

const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#101828]';
const press = 'transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]';

/** Everything about one agent: its job, what it delivers and an example of its screen. */
function Board({ index, onNext }: { index: number; onNext?: () => void }) {
    const station = stations[index];
    const agent = agents.find((a) => a.name === station.agent)!;
    const line = lines[station.line];
    const next = stations[(index + 1) % total];

    return (
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
            <div className="flex flex-col">
                <p className="flex items-center gap-2.5 text-[14px] font-semibold text-slate-600">
                    <span aria-hidden="true" className="h-3 w-8 rounded-full" style={{ background: line.color }} />
                    Stop {index + 1} of {total} on the {line.name} line
                </p>
                <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-black leading-[1.05] tracking-[-0.02em]">{agent.name}</h3>
                <ul className="mt-5 flex flex-col gap-3">
                    {agent.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-3 text-[16px] leading-relaxed text-slate-700">
                            <span aria-hidden="true" className="mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full border-[3px]" style={{ borderColor: line.color }} />
                            {bullet}
                        </li>
                    ))}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2">
                    {agent.metrics.map((metric) => (
                        <li key={metric} className="rounded-full border-2 border-[#101828] px-4 py-1.5 text-[14px] font-bold">{metric}</li>
                    ))}
                </ul>
                {onNext && (
                    <button type="button" onClick={onNext} className={`${press} ${focusRing} mt-8 flex min-h-11 cursor-pointer items-center gap-2 self-start text-[15px] font-bold`}>
                        Next stop: {next.short}
                        <ArrowRight size={18} aria-hidden="true" style={{ color: lines[next.line].color }} />
                    </button>
                )}
            </div>
            <AgentScreen agent={station.agent} />
        </div>
    );
}

export default function MetroRide() {
    const [at, setAt] = useState(0);
    const reduce = useReducedMotion() ?? false;
    const [playing, setPlaying] = useState(true);
    const [holding, setHolding] = useState(false); // the pointer or keyboard is on the board
    const [byKey, setByKey] = useState(false); // keyboard picks switch at once, without movement
    const wide = useWide();

    const map = useRef<HTMLDivElement>(null);
    const board = useRef<HTMLDivElement>(null);
    const train = useRef<SVGGElement>(null);
    const travelled = useRef(0);
    const ride = useRef<ReturnType<typeof animate> | null>(null);
    const inView = useInView(map, { amount: 0.5 });
    const running = wide && inView && playing && !holding && !reduce;

    const place = useCallback((distance: number) => {
        travelled.current = distance;
        const { x, y, angle } = positionAt(distance);
        train.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
    }, []);

    // Put the train back where it was whenever the map is drawn again (after a window resize).
    const attachTrain = useCallback((node: SVGGElement | null) => {
        train.current = node;
        if (node) place(travelled.current);
    }, [place]);

    // Sends the train the shorter way round to a station.
    const drive = useCallback((index: number, instant: boolean, arrived?: () => void) => {
        ride.current?.stop();
        let distance = stops[index] - (((travelled.current % LOOP) + LOOP) % LOOP);
        if (distance > LOOP / 2) distance -= LOOP;
        if (distance < -LOOP / 2) distance += LOOP;
        if (instant) {
            place(stops[index]);
            arrived?.();
            return;
        }
        ride.current = animate(travelled.current, travelled.current + distance, {
            duration: Math.min(1.4, 0.5 + Math.abs(distance) / 800),
            ease: [0.77, 0, 0.175, 1],
            onUpdate: place,
            onComplete: arrived,
        });
    }, [place]);

    useEffect(() => () => ride.current?.stop(), []);

    useEffect(() => {
        if (!running) return;
        const next = (at + 1) % total;
        const timer = window.setTimeout(() => {
            setByKey(false);
            drive(next, false, () => setAt(next));
        }, DWELL);
        return () => window.clearTimeout(timer);
    }, [running, at, drive]);

    const pick = (index: number, keyboard: boolean) => {
        setPlaying(false);
        setByKey(keyboard);
        setAt(index);
        drive(index, keyboard || reduce);
    };

    // On a short screen the board can be below the fold, so bring it up after a click on the map.
    const show = (index: number, keyboard: boolean) => {
        pick(index, keyboard);
        board.current?.scrollIntoView({ block: 'nearest', behavior: keyboard || reduce ? 'auto' : 'smooth' });
    };

    if (!wide) {
        // Narrow screens get the line as an upright strip; the open station's board sits under it.
        return (
            <ol className="mx-auto max-w-[640px]">
                {stations.map((station, i) => {
                    const open = i === at;
                    const color = lines[station.line].color;
                    return (
                        <li key={station.agent} className="relative pl-11">
                            {i < total - 1 && <span aria-hidden="true" className="absolute bottom-[-22px] left-[10px] top-[22px] w-[6px]" style={{ background: color }} />}
                            <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => { travelled.current = stops[i]; setAt(i); }}
                                className={`${focusRing} flex min-h-11 w-full cursor-pointer items-center text-left text-[18px] ${open ? 'font-black' : 'font-semibold'}`}
                            >
                                <span aria-hidden="true" className="absolute left-0 top-[9px] h-[26px] w-[26px] rounded-full border-[6px]" style={{ borderColor: color, background: open ? color : '#fff' }} />
                                {station.short}
                            </button>
                            {open && <div className="pb-8 pt-3"><Board index={i} /></div>}
                        </li>
                    );
                })}
            </ol>
        );
    }

    return (
        <>
            <div ref={map} className="relative w-full" style={{ aspectRatio: `${MAP.width} / ${MAP.height}` }}>
                <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
                    {stations.map((station, i) => (
                        <polyline
                            key={station.agent}
                            points={stretch(i).join(' ')}
                            fill="none"
                            stroke={lines[station.line].color}
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            // the way back to the start is dashed: orders returning as new data
                            strokeDasharray={i === total - 1 ? '2 20' : undefined}
                        />
                    ))}
                    <text x="375" y="362" textAnchor="middle" fontSize="15" fill="#475569">Approved orders feed the next signal</text>
                </svg>

                {stations.map((station, i) => {
                    const open = i === at;
                    const color = lines[station.line].color;
                    return (
                        <button
                            key={station.agent}
                            type="button"
                            aria-pressed={open}
                            onClick={(e) => show(i, e.detail === 0)}
                            className={`${focusRing} group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full`}
                            style={{ left: `${(station.at[0] / MAP.width) * 100}%`, top: `${(station.at[1] / MAP.height) * 100}%` }}
                        >
                            <span
                                aria-hidden="true"
                                className="h-7 w-7 rounded-full border-[6px] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-125 group-active:scale-100"
                                style={{ borderColor: open ? '#101828' : color, background: '#fff', transform: open ? 'scale(1.25)' : undefined }}
                            />
                            <span
                                className={`absolute whitespace-nowrap rounded-md px-2 py-0.5 text-[14px] font-bold transition-colors duration-200 xl:text-[16px] ${open ? 'bg-[#101828] text-white' : 'text-[#101828]'} ${station.label === 'above'
                                    ? 'bottom-full mb-1'
                                    : station.label === 'below' ? 'top-full mt-1' : 'right-full mr-1'}`}
                            >
                                {station.short}
                            </span>
                        </button>
                    );
                })}

                <svg viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                    <g ref={attachTrain} className="drop-shadow-md">
                        <rect x="-24" y="-9" width="48" height="18" rx="9" fill="#101828" />
                        {[-12, 0, 12].map((x) => <circle key={x} cx={x} cy="0" r="3" fill="#fff" />)}
                    </g>
                </svg>
            </div>

            <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-[#101828] pb-4">
                <ul className="flex flex-wrap gap-x-7 gap-y-2">
                    {Object.values(lines).map((line) => (
                        <li key={line.name} className="flex items-center gap-2.5 text-[14px]">
                            <span aria-hidden="true" className="h-3 w-8 rounded-full" style={{ background: line.color }} />
                            <span><b className="font-extrabold">{line.name}</b> <span className="text-slate-600">{line.job}</span></span>
                        </li>
                    ))}
                </ul>
                {!reduce && (
                    <button
                        type="button"
                        onClick={() => setPlaying((on) => !on)}
                        className={`${press} ${focusRing} flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[3px] border-[#101828] px-5 text-[14px] font-extrabold`}
                    >
                        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                        {playing ? 'Pause the train' : 'Run the train'}
                    </button>
                )}
            </div>

            {/* All nine boards share one cell, so the page height holds while they swap. */}
            <div
                ref={board}
                aria-live={running ? 'off' : 'polite'}
                className="grid scroll-mt-24"
                onPointerEnter={() => setHolding(true)}
                onPointerLeave={() => setHolding(false)}
                onFocus={() => setHolding(true)}
                onBlur={() => setHolding(false)}
            >
                {stations.map((station, i) => (
                    <div
                        key={station.agent}
                        className={`[grid-area:1/1] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:translate-y-0 ${byKey ? '' : 'transition-[opacity,translate,visibility]'} ${i === at
                            ? 'visible translate-y-0 opacity-100 delay-75 duration-250'
                            : 'invisible translate-y-2 opacity-0 duration-150'}`}
                    >
                        <Board index={i} onNext={() => pick((i + 1) % total, false)} />
                    </div>
                ))}
            </div>
        </>
    );
}
