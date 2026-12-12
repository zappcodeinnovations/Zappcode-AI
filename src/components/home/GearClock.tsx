import type { LucideIcon } from 'lucide-react';
import { TICKS_PER_AGENT } from './AgentClock';

// A skeleton clock in the site's colours with the nine agents round it. Every gear turns,
// a hand moves once a second, and it reaches the next agent every few seconds.

type Props = {
    agents: { name: string; icon: LucideIcon }[];
    tick: number; // one per second, never reset, so the hand always turns the short way
    active: number;
    moving: boolean; // whether the gears turn
    onPick: (index: number) => void;
    onHold: (holding: boolean) => void;
};

const NAMES = 45.8; // radius of the lettering in the 100×100 view box

// Light and shade for each metal.
const metals = {
    blue: ['#7DB4FF', '#2563EB', '#1E3A8A'],
    cyan: ['#A5F3FC', '#22D3EE', '#0E6E8C'],
    steel: ['#F1F5F9', '#A9B8D4', '#566384'],
    indigo: ['#A5B4FC', '#6366F1', '#312E81'],
    orange: ['#FED7AA', '#F97316', '#9A3412'],
    shadow: ['#2B3A86', '#1B2460', '#0F1436'],
};
type Metal = keyof typeof metals;

// Point at `turn` (0 to 1, clockwise from 12 o'clock) and radius r from (cx, cy).
const point = (turn: number, r: number, cx = 50, cy = 50) => {
    const angle = turn * Math.PI * 2 - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
};
const arc = (from: number, to: number, r: number) => {
    const a = point(from, r);
    const b = point(to, r);
    return `M ${a.x} ${a.y} A ${r} ${r} 0 0 ${to > from ? 1 : 0} ${b.x} ${b.y}`;
};

// A toothed wheel with a round opening of radius `hole`.
const cog = (cx: number, cy: number, r: number, teeth: number, depth: number, hole: number) => {
    const outline = Array.from({ length: teeth }, (_, k) =>
        ([[0, r - depth], [0.2, r], [0.48, r], [0.68, r - depth]] as const).map(([part, radius]) => {
            const p = point((k + part) / teeth, radius, cx, cy);
            return `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
        }).join(' L '),
    ).join(' L ');
    const opening = `M ${cx + hole} ${cy} A ${hole} ${hole} 0 1 0 ${cx - hole} ${cy} A ${hole} ${hole} 0 1 0 ${cx + hole} ${cy} Z`;
    return `M ${outline} Z ${opening}`;
};

// Turns its contents about (x, y).
const spin = (x: number, y: number, seconds: number, reverse: boolean, moving: boolean) => ({
    transformOrigin: `${x}px ${y}px`,
    animationDuration: `${seconds}s`,
    animationDirection: reverse ? 'reverse' : 'normal',
    animationPlayState: moving ? 'running' : 'paused',
});

type GearProps = {
    x: number; y: number; r: number;
    metal: Metal;
    spokes?: number; // 0 gives a solid plate
    reverse?: boolean;
    moving: boolean;
};

function Gear({ x, y, r, metal, spokes = 0, reverse = false, moving }: GearProps) {
    const teeth = Math.round(r * 3.2);
    const depth = 1.15;
    const hole = spokes ? r * 0.68 : 0.01;
    const edge = metals[metal][2];
    const fill = `url(#metal-${metal})`;

    return (
        <g>
            {/* Shadow that stays put while the wheel turns, to lift it off the ones behind. */}
            <circle
                cx={x + 0.5} cy={y + 0.8} r={spokes ? (r - depth + hole) / 2 : r - depth}
                fill={spokes ? 'none' : '#000'} stroke="#000" strokeWidth={spokes ? r - depth - hole : 0} opacity="0.45"
            />
            {/* Larger wheels turn more slowly, as meshed gears would. */}
            <g className="animate-spin" style={spin(x, y, r * 1.7, reverse, moving)}>
                <path d={cog(x, y, r, teeth, depth, hole)} fill={fill} fillRule="evenodd" stroke={edge} strokeWidth="0.2" />
                <circle cx={x} cy={y} r={r - depth - 0.5} fill="none" stroke={edge} strokeWidth="0.25" />
                {spokes > 0 && Array.from({ length: spokes }, (_, i) => {
                    const end = point(i / spokes, hole + 0.2, x, y);
                    return <line key={i} x1={x} y1={y} x2={end.x} y2={end.y} stroke={fill} strokeWidth={r * 0.13} />;
                })}
                {spokes === 0 && Array.from({ length: 5 }, (_, i) => {
                    const p = point(i / 5, r * 0.52, x, y);
                    return <circle key={i} cx={p.x} cy={p.y} r={r * 0.14} fill="#0A0D26" stroke={edge} strokeWidth="0.25" />;
                })}
                <circle cx={x} cy={y} r={r * 0.24} fill={fill} stroke={edge} strokeWidth="0.35" />
                <circle cx={x} cy={y} r={r * 0.09} fill="#07081A" />
            </g>
        </g>
    );
}

export default function GearClock({ agents, tick, active, moving, onPick, onHold }: Props) {
    const total = agents.length * TICKS_PER_AGENT;
    const now = ((tick % total) + total) % total;
    const passed = now - active * TICKS_PER_AGENT;
    const half = 0.5 / agents.length;

    return (
        <div className="@container relative mx-auto aspect-square w-full max-w-[min(100%,calc(100svh-8rem),680px)]">
            <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <defs>
                    {Object.entries(metals).map(([name, [light, mid, dark]]) => (
                        // In user space, so that thin straight spokes are shaded too.
                        <linearGradient key={name} id={`metal-${name}`} gradientUnits="userSpaceOnUse" x1="20" y1="12" x2="80" y2="88" spreadMethod="reflect">
                            <stop offset="0%" stopColor={light} />
                            <stop offset="45%" stopColor={mid} />
                            <stop offset="75%" stopColor={dark} />
                            <stop offset="100%" stopColor={mid} />
                        </linearGradient>
                    ))}
                    <radialGradient id="clock-depth">
                        <stop offset="55%" stopColor="#10163F" />
                        <stop offset="100%" stopColor="#07081A" />
                    </radialGradient>
                </defs>

                <circle cx="50" cy="50" r="38" fill="url(#clock-depth)" />

                {/* Outer wheel with its lugs and rivets */}
                <g className="animate-spin" style={spin(50, 50, 120, false, moving)}>
                    <path d={cog(50, 50, 42, 72, 1.9, 36)} fill="url(#metal-blue)" fillRule="evenodd" stroke="#1E3A8A" strokeWidth="0.2" />
                    <circle cx="50" cy="50" r="38.9" fill="none" stroke="#93C5FD" strokeOpacity="0.55" strokeWidth="0.25" />
                    {Array.from({ length: 12 }, (_, i) => {
                        const from = point(i / 12, 31.5);
                        const to = point(i / 12, 36.5);
                        const rivet = point(i / 12, 37.8);
                        return (
                            <g key={i}>
                                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="url(#metal-blue)" strokeWidth="2.6" />
                                <circle cx={rivet.x} cy={rivet.y} r="1.35" fill="url(#metal-steel)" stroke="#1E3A8A" strokeWidth="0.3" />
                                <circle cx={rivet.x} cy={rivet.y} r="0.45" fill="#07081A" />
                            </g>
                        );
                    })}
                </g>

                {/* Clockwork, listed from back to front */}
                <Gear x={46.5} y={72.5} r={9} metal="shadow" spokes={6} moving={moving} />
                <Gear x={37} y={28} r={7} metal="shadow" spokes={5} reverse moving={moving} />
                <Gear x={64} y={29} r={7.5} metal="shadow" moving={moving} />
                <Gear x={26.5} y={50.5} r={9.4} metal="blue" spokes={5} moving={moving} />
                <Gear x={62.7} y={67.5} r={12} metal="indigo" reverse moving={moving} />
                <Gear x={73} y={56.5} r={6} metal="orange" spokes={4} moving={moving} />
                <Gear x={35} y={38} r={10.2} metal="indigo" spokes={6} reverse moving={moving} />
                <Gear x={68} y={40} r={11.2} metal="cyan" spokes={5} moving={moving} />
                <Gear x={49.5} y={29} r={10} metal="steel" spokes={8} reverse moving={moving} />
                <Gear x={50} y={50} r={14} metal="blue" moving={moving} />
                <Gear x={33} y={64} r={9.6} metal="steel" spokes={6} reverse moving={moving} />

                {/* One dot per second. Those passed since the current agent are lit. */}
                {Array.from({ length: total }, (_, i) => {
                    const since = i - active * TICKS_PER_AGENT;
                    const lit = since >= 0 && since < TICKS_PER_AGENT && since <= passed;
                    const { x, y } = point(i / total, 42.9);
                    return <circle key={i} cx={x} cy={y} r={lit ? 0.55 : 0.22} fill={lit ? '#FB923C' : '#64748B'} />;
                })}

                {/* Rule that slides round to the current agent */}
                <g
                    className="transition-transform duration-500 ease-out motion-reduce:transition-none"
                    style={{ transform: `rotate(${(Math.floor(tick / TICKS_PER_AGENT) * 360) / agents.length}deg)`, transformOrigin: '50px 50px' }}
                >
                    <path d={arc(-half * 0.85, half * 0.85, 48.9)} fill="none" stroke="#67E8F9" strokeWidth="0.7" />
                </g>

                {agents.map(({ name }, i) => {
                    const turn = i / agents.length;
                    // Along the bottom the curve runs the other way, so the name is not upside down.
                    const below = turn > 0.25 && turn < 0.75;
                    return (
                        <g key={name} className="@max-[430px]:hidden">
                            <path id={`gear-name-${i}`} d={below ? arc(turn + half, turn - half, NAMES) : arc(turn - half, turn + half, NAMES)} fill="none" />
                            <text
                                dominantBaseline="central"
                                fill={i === active ? '#67E8F9' : '#CBD5E1'}
                                className="text-[2.7px] font-medium tracking-[0.05px] transition-[fill] duration-500"
                            >
                                <textPath href={`#gear-name-${i}`} startOffset="50%" textAnchor="middle">{name}</textPath>
                            </text>
                        </g>
                    );
                })}

                {/* The hand. The slight overshoot gives each second the feel of a real tick. */}
                <g
                    data-hand=""
                    className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none"
                    style={{ transform: `rotate(${(tick / total) * 360}deg)`, transformOrigin: '50px 50px' }}
                >
                    <path
                        d="M49.15 62 L49.8 8.5 L50.2 8.5 L50.85 62 Z"
                        fill="#F97316" stroke="#07081A" strokeWidth="0.55" style={{ paintOrder: 'stroke' }}
                    />
                    <circle cx="50" cy="59" r="1.6" fill="#F97316" stroke="#07081A" strokeWidth="0.45" />
                </g>
                <circle cx="50" cy="50" r="2.3" fill="#07081A" stroke="#FB923C" strokeWidth="0.8" />
            </svg>

            {/* Clickable areas over the names. Small clocks show an icon there instead. */}
            {agents.map(({ name, icon: Icon }, i) => {
                const { x, y } = point(i / agents.length, NAMES);
                return (
                    <button
                        key={name}
                        type="button"
                        aria-label={`${name} Agent`}
                        aria-pressed={i === active}
                        onMouseEnter={() => { onPick(i); onHold(true); }}
                        onMouseLeave={() => onHold(false)}
                        onFocus={() => { onPick(i); onHold(true); }}
                        onBlur={() => onHold(false)}
                        onClick={() => onPick(i)}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className="absolute flex h-[9cqw] w-[13cqw] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-cyan-400"
                    >
                        <Icon aria-hidden="true" className={`hidden h-4 w-4 @max-[430px]:block ${i === active ? 'text-cyan-300' : 'text-slate-300'}`} />
                    </button>
                );
            })}
        </div>
    );
}
