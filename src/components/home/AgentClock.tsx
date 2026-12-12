import type { LucideIcon } from 'lucide-react';

// The nine agents drawn as an engraved compass, in the site's night colours.
// The needle moves once a second and reaches the next agent every few seconds.

export const TICKS_PER_AGENT = 6;

type Props = {
    agents: { name: string; icon: LucideIcon }[];
    tick: number; // one per second, never reset, so the needle always turns the short way
    active: number;
    onPick: (index: number) => void;
    onHold: (holding: boolean) => void;
};

const LINE = '#8EA6E8'; // engraved linework
const NIGHT = '#07081A'; // section background, used to hide lines behind shapes
const CYAN = '#67E8F9'; // current agent
const ORANGE = '#F97316'; // needle and the seconds it has passed
const CY = 60; // centre of the compass in the 100×120 view box
const NAMES = 40.4; // radius of the lettering

// Point at `turn` (0 to 1, clockwise from north) and radius r from the centre.
const point = (turn: number, r: number) => {
    const angle = turn * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + r * Math.cos(angle), y: CY + r * Math.sin(angle) };
};
const at = (turn: number, r: number) => {
    const p = point(turn, r);
    return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
};
const arc = (from: number, to: number, r: number) => `M ${at(from, r)} A ${r} ${r} 0 0 ${to > from ? 1 : 0} ${at(to, r)}`;

// One point of the compass rose: a dark half and a coloured half.
function RosePoint({ turn, length, width, colour }: { turn: number; length: number; width: number; colour: string }) {
    return (
        <g stroke={LINE} strokeWidth="0.18" strokeLinejoin="round">
            <path d={`M 50 ${CY} L ${at(turn - 0.125, width)} L ${at(turn, length)} Z`} fill="#0D1030" />
            <path d={`M 50 ${CY} L ${at(turn, length)} L ${at(turn + 0.125, width)} Z`} fill={colour} />
        </g>
    );
}

// Small kite-shaped ornament pointing outwards.
const kite = (turn: number, from: number, to: number, spread: number) =>
    `M ${at(turn, from)} L ${at(turn - spread, (from + to) / 2)} L ${at(turn, to)} L ${at(turn + spread, (from + to) / 2)} Z`;

export default function AgentClock({ agents, tick, active, onPick, onHold }: Props) {
    const total = agents.length * TICKS_PER_AGENT;
    const now = ((tick % total) + total) % total;
    const passed = now - active * TICKS_PER_AGENT;
    const half = 0.5 / agents.length;

    return (
        <div className="@container relative mx-auto aspect-[5/6] w-full max-w-[min(100%,calc((100svh-8rem)*5/6),600px)]">
            <svg viewBox="0 0 100 120" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <defs>
                    <radialGradient id="compass-point" gradientUnits="userSpaceOnUse" cx="50" cy={CY} r="32">
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#22D3EE" />
                    </radialGradient>
                </defs>

                {/* Faint construction lines */}
                <g fill="none" stroke={LINE} strokeOpacity="0.35" strokeWidth="0.12">
                    <circle cx="50" cy={CY} r="47.4" strokeDasharray="0.5 0.9" />
                    <circle cx="50" cy={CY} r="27" />
                    <path d={`M 46.5 ${CY + 45} V ${CY + 52} M 53.5 ${CY + 45} V ${CY + 52} M 46.5 ${CY - 45} V ${CY - 50} M 53.5 ${CY - 45} V ${CY - 50}`} />
                </g>

                {/* Long north–south and east–west axes with their ornaments */}
                <g stroke={LINE} strokeWidth="0.22" fill="none">
                    <path d={`M 50 ${CY - 45} V 5 M 50 ${CY + 45} V 113 M 5.5 ${CY} H 1 M 94.5 ${CY} H 99`} />
                    <circle cx="50" cy="7.8" r="1.1" fill={NIGHT} />
                    <circle cx="50" cy="111" r="1.3" fill={NIGHT} />
                    <circle cx="50" cy="116" r="2.2" fill={NIGHT} />
                    <circle cx="50" cy="116" r="0.7" fill={LINE} />
                </g>
                <g fill={LINE}>
                    <path d="M 50 1.5 L 51.3 4 L 50 6.5 L 48.7 4 Z" />
                    <path d="M 50 112.8 L 51 114.5 L 50 119.6 L 49 114.5 Z" />
                    {[0.125, 0.375, 0.625, 0.875].map((turn) => <path key={turn} d={kite(turn, 44.8, 49.4, 0.006)} />)}
                </g>

                {/* Lettering ring and degree ring */}
                <g fill="none" stroke={LINE}>
                    <circle cx="50" cy={CY} r="44.6" strokeWidth="0.35" />
                    <circle cx="50" cy={CY} r="43.8" strokeWidth="0.12" />
                    <circle cx="50" cy={CY} r="37" strokeWidth="0.3" />
                    <circle cx="50" cy={CY} r="33.6" strokeWidth="0.12" />
                </g>
                <path
                    d={Array.from({ length: 180 }, (_, i) => `M ${at(i / 180, 36)} L ${at(i / 180, 37)}`).join(' ')}
                    stroke={LINE} strokeOpacity="0.55" strokeWidth="0.1" fill="none"
                />

                {/* Second marks. Those passed since the current agent are lit. */}
                {Array.from({ length: total }, (_, i) => {
                    const since = i - active * TICKS_PER_AGENT;
                    const lit = since >= 0 && since < TICKS_PER_AGENT && since <= passed;
                    const major = i % TICKS_PER_AGENT === 0;
                    const from = point(i / total, major ? 33.6 : 34.4);
                    const to = point(i / total, 36);
                    return (
                        <line
                            key={i}
                            x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                            stroke={lit ? ORANGE : LINE}
                            strokeWidth={lit ? 0.55 : major ? 0.4 : 0.18}
                            className="transition-[stroke,stroke-width] duration-300"
                        />
                    );
                })}

                {/* Compass rose */}
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <RosePoint key={k} turn={(k + 0.5) / 8} length={21} width={9} colour="#1E2A6E" />)}
                {[1, 3, 5, 7].map((k) => <RosePoint key={k} turn={k / 8} length={27} width={7} colour="#1D4ED8" />)}
                <g fill="none" stroke={LINE}>
                    <circle cx="50" cy={CY} r="16.4" strokeWidth="0.3" />
                    <circle cx="50" cy={CY} r="14.6" strokeWidth="0.15" />
                </g>
                <path
                    d={Array.from({ length: 72 }, (_, i) => `M ${at(i / 72, 14.6)} L ${at((i + 0.5) / 72, 16.4)}`).join(' ')}
                    stroke={LINE} strokeWidth="0.14" fill="none"
                />
                {[0, 2, 4, 6].map((k) => <RosePoint key={k} turn={k / 8} length={31.5} width={6.5} colour="url(#compass-point)" />)}
                <circle cx="50" cy={CY} r="6.4" fill={NIGHT} stroke={LINE} strokeWidth="0.35" />
                <circle cx="50" cy={CY} r="5" fill="none" stroke={LINE} strokeWidth="0.14" strokeDasharray="0.3 0.5" />

                {/* Rules that slide round to the current agent */}
                <g
                    className="transition-transform duration-500 ease-out motion-reduce:transition-none"
                    style={{ transform: `rotate(${(Math.floor(tick / TICKS_PER_AGENT) * 360) / agents.length}deg)`, transformOrigin: `50px ${CY}px` }}
                >
                    <path d={arc(-half * 0.9, half * 0.9, 37.7)} fill="none" stroke={CYAN} strokeWidth="0.9" />
                    <path d={arc(-half * 0.9, half * 0.9, 43.2)} fill="none" stroke={CYAN} strokeWidth="0.35" />
                </g>

                {/* Agent names, lettered round the ring */}
                {agents.map(({ name }, i) => {
                    const turn = i / agents.length;
                    // Along the bottom the curve runs the other way, so the name is not upside down.
                    const below = turn > 0.25 && turn < 0.75;
                    return (
                        <g key={name} className="@max-[430px]:hidden">
                            <path d={`M ${at(turn + half, 37)} L ${at(turn + half, 43.8)}`} stroke={LINE} strokeWidth="0.15" />
                            <path d={kite(turn + half, 38.8, 42, 0.004)} fill={LINE} />
                            <path id={`compass-name-${i}`} d={below ? arc(turn + half, turn - half, NAMES) : arc(turn - half, turn + half, NAMES)} fill="none" />
                            <text
                                dominantBaseline="central"
                                fill={i === active ? CYAN : '#CBD5E1'}
                                className="font-serif text-[2.75px] tracking-[0.08px] transition-[fill] duration-500"
                            >
                                <textPath href={`#compass-name-${i}`} startOffset="50%" textAnchor="middle">{name}</textPath>
                            </text>
                        </g>
                    );
                })}

                {/* The needle. The slight overshoot gives each second the feel of a real tick. */}
                <g
                    data-hand=""
                    className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none"
                    style={{ transform: `rotate(${(tick / total) * 360}deg)`, transformOrigin: `50px ${CY}px` }}
                >
                    <path d={`M 50 ${CY - 36.6} L 48.4 ${CY} L 50 ${CY} Z`} fill="#FB923C" />
                    <path d={`M 50 ${CY - 36.6} L 51.6 ${CY} L 50 ${CY} Z`} fill="#EA580C" />
                    <path d={`M 50 ${CY + 13} L 48.7 ${CY} L 51.3 ${CY} Z`} fill={LINE} />
                </g>
                <circle cx="50" cy={CY} r="2.6" fill={NIGHT} stroke={LINE} strokeWidth="0.4" />
                <circle cx="50" cy={CY} r="1" fill={LINE} />
            </svg>

            {/* Clickable areas over the names. Small prints show an icon there instead. */}
            {agents.map(({ name, icon: Icon }, i) => {
                const { x, y } = point(i / agents.length, NAMES);
                const on = i === active;
                return (
                    <button
                        key={name}
                        type="button"
                        aria-label={`${name} Agent`}
                        aria-pressed={on}
                        onMouseEnter={() => { onPick(i); onHold(true); }}
                        onMouseLeave={() => onHold(false)}
                        onFocus={() => { onPick(i); onHold(true); }}
                        onBlur={() => onHold(false)}
                        onClick={() => onPick(i)}
                        style={{ left: `${x}%`, top: `${y / 1.2}%` }}
                        className="absolute flex h-[9cqw] w-[13cqw] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-cyan-400"
                    >
                        <Icon aria-hidden="true" className={`hidden h-4 w-4 @max-[430px]:block ${on ? 'text-cyan-300' : 'text-slate-300'}`} />
                    </button>
                );
            })}
        </div>
    );
}
