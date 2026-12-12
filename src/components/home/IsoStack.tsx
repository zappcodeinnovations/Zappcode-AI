import { useId } from 'react';
import BrandName from '../BrandName';

// Four products drawn as an isometric stack, one rounded tile each, with small blocks that
// move on the current one. The current tile slides out, floats and casts a coloured glow.

type Point = [number, number];

const CX = 56; // centre of the slabs in the view box
const GAP = 24; // vertical distance between slabs
const THICK = 4.5;
const LIFT = 19; // how far the slabs above the current one move up, to uncover it

// Colours of each slab, top to bottom: orange, blue, cyan, violet. `ink` is the same colour, deep enough to read as text.
const paints = [
    { ink: '#C2570C', top: '#F97316', shine: '#FDA862', side: '#C2570C', dark: '#8F3B07', pale: '#FFE0C2', paleSide: '#FDBA74' },
    { ink: '#2563EB', top: '#2563EB', shine: '#5C8DF6', side: '#1D4ED8', dark: '#1E3A8A', pale: '#D3E0FD', paleSide: '#93B4FA' },
    { ink: '#0E7490', top: '#22D3EE', shine: '#7DE9F8', side: '#0EA5C4', dark: '#0E6E8C', pale: '#CFF5FB', paleSide: '#7FE0F2' },
    { ink: '#7C3AED', top: '#7C3AED', shine: '#A271F7', side: '#6D28D9', dark: '#4C1D95', pale: '#E6DCFD', paleSide: '#BFA6FA' },
];

const lift = (index: number, active: number) => (index < active ? -LIFT : 0);

const to = ([x, y]: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const down = ([x, y]: Point, depth: number): Point => [x, y + depth];

// A rhombus with rounded corners standing `depth` tall: its top face and the visible sides.
// Corners are given as top, right, bottom, left.
function prism([top, right, bottom, left]: Point[], radius: number, depth: number) {
    const cut = (from: Point, towards: Point) => mix(from, towards, Math.min(0.45, radius / Math.hypot(towards[0] - from[0], towards[1] - from[1])));
    const corners = [[left, top, right], [top, right, bottom], [right, bottom, left], [bottom, left, top]];
    const face = corners.map(([before, corner, after], i) => `${i ? 'L' : 'M'} ${to(cut(corner, before))} Q ${to(corner)} ${to(cut(corner, after))}`).join(' ') + ' Z';

    // the lower outline, from the leftmost point round the front to the rightmost
    const la = cut(left, bottom), lb = cut(left, top), ra = cut(right, top), rb = cut(right, bottom);
    const bl = cut(bottom, left), br = cut(bottom, right);
    const westmost = mix(mix(la, left, 0.5), mix(left, lb, 0.5), 0.5);
    const eastmost = mix(mix(ra, right, 0.5), mix(right, rb, 0.5), 0.5);
    const westBend = mix(left, la, 0.5), eastBend = mix(right, rb, 0.5);
    const d = (p: Point) => to(down(p, depth));
    const side = `M ${d(westmost)} Q ${d(westBend)} ${d(la)} L ${d(bl)} Q ${d(bottom)} ${d(br)} L ${d(rb)} Q ${d(eastBend)} ${d(eastmost)}`
        + ` L ${to(eastmost)} Q ${to(eastBend)} ${to(rb)} L ${to(br)} Q ${to(bottom)} ${to(bl)} L ${to(la)} Q ${to(westBend)} ${to(westmost)} Z`;
    return { face, side };
}

// A block standing on a slab. u runs down-right across the slab, v down-left, both 0 to 1.
function Block({ y, u, v, size, height, side, on }: { y: number; u: number; v: number; size: number; height: number; side: string; on: boolean }) {
    const at = (a: number, b: number): Point => [CX + (a - b) * 50, y + (a + b) * 29 - height];
    const shape = prism([at(u, v), at(u + size, v), at(u + size, v + size), at(u, v + size)], size * 15, height);
    return (
        <g>
            <path d={shape.side} fill={side} />
            <path d={shape.face} fill="#FFFFFF" fillOpacity={on ? 0.97 : 0.88} />
        </g>
    );
}

// What stands on each slab. `beat` counts up while the slab is current.
function Objects({ index, y, side, on, beat }: { index: number; y: number; side: string; on: boolean; beat: number }) {
    const block = { y, side, on };
    const move = 'transition-transform duration-700 ease-in-out motion-reduce:transition-none';

    if (index === 0) {
        // The team: one block after another steps up, as people punch in.
        const spots: Point[] = [[0.2, 0.2], [0.45, 0.2], [0.7, 0.2], [0.2, 0.55], [0.45, 0.55], [0.7, 0.55]];
        return spots.map(([u, v], i) => (
            <g key={i} className={move} style={{ transform: `translateY(${on && beat % spots.length === i ? -5 : 0}px)` }}>
                <Block {...block} u={u} v={v} size={0.1} height={5} />
            </g>
        ));
    }
    if (index === 1) {
        // Demand: rising bars with a marker hopping along the forecast.
        const heights = [3, 5, 4, 7, 10, 13];
        const step = on ? beat % heights.length : 0;
        const du = 0.12;
        return (
            <>
                {heights.map((height, i) => <Block key={i} {...block} u={0.12 + i * du} v={0.62 - i * du * 0.45} size={0.085} height={height} />)}
                <g className={move} style={{ transform: `translate(${step * (du + du * 0.45) * 50}px, ${step * (du - du * 0.45) * 29 - heights[step] - 3}px)` }}>
                    <Block {...block} u={0.14} v={0.64} size={0.045} height={3} />
                </g>
            </>
        );
    }
    if (index === 2) {
        // Billing: stacks of invoices; the top sheet of one lifts to be checked.
        const stacks = [{ u: 0.16, v: 0.52, count: 3 }, { u: 0.4, v: 0.36, count: 5 }, { u: 0.64, v: 0.2, count: 4 }];
        return stacks.map((stack, s) => Array.from({ length: stack.count }, (_, i) => (
            <g
                key={`${s}-${i}`}
                className={move}
                style={{ transform: `translateY(${-i * 2.2 - (on && i === stack.count - 1 && beat % stacks.length === s ? 5 : 0)}px)` }}
            >
                <Block {...block} u={stack.u} v={stack.v} size={0.17} height={1.4} />
            </g>
        )));
    }
    // CRM: leads ranked by height, with the pick resting on one at a time.
    const ranks = [{ u: 0.22, v: 0.6, height: 13 }, { u: 0.45, v: 0.42, height: 8 }, { u: 0.68, v: 0.24, height: 4 }];
    const pick = ranks[on ? beat % ranks.length : 0];
    return (
        <>
            {ranks.map((rank, i) => <Block key={i} {...block} u={rank.u} v={rank.v} size={0.13} height={rank.height} />)}
            <g className={move} style={{ transform: `translate(${(pick.u - ranks[0].u - (pick.v - ranks[0].v)) * 50}px, ${(pick.u - ranks[0].u + pick.v - ranks[0].v) * 29 - pick.height - 3}px)` }}>
                <Block {...block} u={0.26} v={0.64} size={0.05} height={3.5} />
            </g>
        </>
    );
}

type Props = {
    names: string[];
    active: number;
    beat: number;
    onPick: (index: number) => void;
};

// Gradient stops fade from one colour to another when the current tile changes.
const stop = (offset: number, colour: string) => (
    <stop offset={offset} style={{ stopColor: colour }} className="transition-[stop-color] duration-700 motion-reduce:transition-none" />
);

export default function IsoStack({ names, active, beat, onPick }: Props) {
    const id = useId();
    return (
        <div className="@container relative mx-auto aspect-[1000/972] w-full max-w-[min(100%,560px)] lg:max-w-[min(100%,calc(var(--stage)*1.03))]">
            {/* Pointer shortcut only: keyboard users have the name buttons beside it. */}
            <svg viewBox="0 -20 120 162" aria-hidden="true" className="absolute right-0 top-0 h-full w-[72%] overflow-visible">
                <defs>
                    <radialGradient id={`${id}floor`}>
                        <stop offset="0" stopColor="#1E2A63" stopOpacity="0.22" />
                        <stop offset="1" stopColor="#1E2A63" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <ellipse cx={CX + 3} cy="138" rx="54" ry="9" fill={`url(#${id}floor)`} />

                {paints.map((_, i) => paints.length - 1 - i).map((index) => {
                    const paint = paints[index];
                    const on = index === active;
                    const y = index * GAP;
                    const tile = prism([[CX, y], [CX + 50, y + 29], [CX, y + 58], [CX - 50, y + 29]], 11, THICK);
                    const inset = prism([[CX, y + 4.5], [CX + 42, y + 29], [CX, y + 53.5], [CX - 42, y + 29]], 9, 0);
                    return (
                        <g
                            key={index}
                            onMouseEnter={() => onPick(index)}
                            onClick={() => onPick(index)}
                            className="cursor-pointer transition-[transform,filter] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                            style={{
                                transform: `translate(${on ? 8 : 0}px, ${lift(index, active)}px)`,
                                filter: on ? `drop-shadow(0px 4px 4px ${paint.top}80)` : 'drop-shadow(0px 1.5px 2px rgba(30,42,99,0.12))',
                            }}
                        >
                            <defs>
                                <linearGradient id={`${id}face${index}`} x1="0" y1="0" x2="0.4" y2="1">
                                    {stop(0, on ? paint.shine : '#FFFFFF')}
                                    {stop(1, on ? paint.top : paint.pale)}
                                </linearGradient>
                                {/* left wall in shade, right wall in light */}
                                <linearGradient id={`${id}edge${index}`}>
                                    {stop(0.4, on ? paint.dark : paint.paleSide)}
                                    {stop(0.6, on ? paint.side : paint.pale)}
                                </linearGradient>
                                <linearGradient id={`${id}block${index}`}>
                                    {stop(0.4, on ? paint.dark : paint.paleSide)}
                                    {stop(0.6, on ? paint.side : paint.paleSide)}
                                </linearGradient>
                            </defs>
                            <g className={on ? 'ai-bob' : undefined}>
                                <path d={tile.side} fill={`url(#${id}edge${index})`} />
                                <path d={tile.face} fill={`url(#${id}face${index})`} stroke="#FFFFFF" strokeWidth="0.6" />
                                <path d={inset.face} fill="none" stroke={on ? '#FFFFFF' : paint.paleSide} strokeOpacity="0.55" strokeWidth="0.5" />
                                <Objects index={index} y={y} side={`url(#${id}block${index})`} on={on} beat={beat} />
                            </g>
                        </g>
                    );
                })}
            </svg>

            {/* Names, each with a rule leading to its slab. */}
            {names.map((name, i) => (
                <div
                    key={name}
                    className="pointer-events-none absolute left-0 flex w-[31.6%] -translate-y-1/2 items-center gap-2 transition-[top] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                    style={{ top: `${((i * GAP + 29 + lift(i, active) + 20) / 162) * 100}%` }}
                >
                    <button
                        type="button"
                        translate="no"
                        aria-pressed={i === active}
                        onMouseEnter={() => onPick(i)}
                        onFocus={() => onPick(i)}
                        onClick={() => onPick(i)}
                        // No background: the current name is written in its slab's colour.
                        style={i === active ? { color: paints[i].ink } : undefined}
                        className={`pointer-events-auto flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-2 py-2 text-[length:clamp(10px,2.9cqw,15px)] transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 @max-[400px]:gap-1 @max-[400px]:px-1 ${i === active ? 'font-semibold' : 'text-slate-600'}`}
                    >
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full transition-shadow duration-500" style={{ backgroundColor: i === active ? paints[i].top : paints[i].paleSide, boxShadow: i === active ? `0 0 0 4px ${paints[i].top}33` : 'none' }} />
                        <BrandName name={name} />
                    </button>
                    <span
                        aria-hidden="true"
                        className={`flex-1 rounded-full transition-colors duration-500 ${i === active ? 'h-[3px]' : 'h-0.5'}`}
                        style={{ backgroundColor: i === active ? paints[i].top : 'rgb(11 16 48 / 0.15)' }}
                    />
                </div>
            ))}
        </div>
    );
}
