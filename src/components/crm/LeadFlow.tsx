import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { flow } from '../../data/crmContent';

// A picture of an enquiry's journey: from every source into the CRM, out to the team, and on to
// bookings and revenue. Small dots travel along the lines. Wide screens get it left to right, narrow
// ones top to bottom.

type Point = [number, number];
type Chip = { label: string; x: number; y: number; w: number; h: number; tone: string };

const tones = ['#EA580C', '#2563EB', '#16A34A', '#7C3AED', '#0E7490'];

function layout(vertical: boolean) {
    if (!vertical) {
        // The CRM is the centre. Every chip it is linked to sits the same distance (REACH) from it,
        // on an arc, so the lines are all the same length; the results sit beyond the team.
        const cx = 548;
        const cy = 206;
        const REACH = 300;
        const arc = (degrees: number) => (degrees * Math.PI) / 180;
        const sources = flow.sources.map((label, i): Chip => {
            const angle = arc((i - 2) * 18);
            return { label, x: cx - REACH * Math.cos(angle) - 240, y: cy + REACH * Math.sin(angle) - 23, w: 240, h: 46, tone: tones[i % tones.length] };
        });
        const team = flow.team.map((label, i): Chip => {
            const angle = arc((i - 1) * 24);
            return { label, x: cx + REACH * Math.cos(angle), y: cy + REACH * Math.sin(angle) - 23, w: 180, h: 46, tone: ['#2563EB', '#16A34A', '#EA580C'][i % 3] };
        });
        const results = flow.results.map((label, i): Chip => ({ label, x: cx + REACH + 180 + 30, y: cy - 70 + i * 140 - 23, w: 130, h: 46, tone: i ? '#EA580C' : '#16A34A' }));
        return { width: 1196, height: 412, sources, team, results, hub: { x: cx - 80, y: cy - 80, w: 160, h: 160 }, size: 16 };
    }
    const sources = flow.sources.map((label, i): Chip => ({ label, x: i * 74, y: 0, w: 64, h: 40, tone: tones[i % tones.length] }));
    const team = flow.team.map((label, i): Chip => ({ label, x: i * 126, y: 450, w: 108, h: 40, tone: ['#2563EB', '#16A34A', '#EA580C'][i % 3] }));
    const results = flow.results.map((label, i): Chip => ({ label, x: 10 + i * 180, y: 650, w: 160, h: 40, tone: i ? '#EA580C' : '#16A34A' }));
    return { width: 360, height: 700, sources, team, results, hub: { x: 100, y: 200, w: 160, h: 160 }, size: 11 };
}

// A smooth line from one point to the next.
const link = (a: Point, b: Point, vertical: boolean) => {
    const k = (vertical ? b[1] - a[1] : b[0] - a[0]) * 0.5;
    return vertical ? `M ${a} C ${a[0]} ${a[1] + k}, ${b[0]} ${b[1] - k}, ${b}` : `M ${a} C ${a[0] + k} ${a[1]}, ${b[0] - k} ${b[1]}, ${b}`;
};

function Graphic({ vertical, moving }: { vertical: boolean; moving: boolean }) {
    const { width, height, sources, team, results, hub, size } = layout(vertical);
    const out = (c: Chip): Point => (vertical ? [c.x + c.w / 2, c.y + c.h] : [c.x + c.w, c.y + c.h / 2]);
    const into = (c: Chip): Point => (vertical ? [c.x + c.w / 2, c.y] : [c.x, c.y + c.h / 2]);
    const hubIn: Point = vertical ? [hub.x + hub.w / 2, hub.y] : [hub.x, hub.y + hub.h / 2];
    const hubOut: Point = vertical ? [hub.x + hub.w / 2, hub.y + hub.h] : [hub.x + hub.w, hub.y + hub.h / 2];
    const centre: Point = [hub.x + hub.w / 2, hub.y + hub.h / 2];

    // On wide screens each line meets the CRM's circle at the point facing its chip, so the lines are the same length.
    const onCircle = (p: Point): Point => {
        const dx = p[0] - centre[0];
        const dy = p[1] - centre[1];
        const d = Math.hypot(dx, dy);
        return [centre[0] + (dx / d) * (hub.w / 2), centre[1] + (dy / d) * (hub.w / 2)];
    };

    const lines: { d: string; tone: string }[] = [
        ...sources.map((c) => ({ d: link(out(c), vertical ? hubIn : onCircle(out(c)), vertical), tone: c.tone })),
        ...team.map((c) => ({ d: link(vertical ? hubOut : onCircle(into(c)), into(c), vertical), tone: '#2563EB' })),
        ...team.map((c, i) => ({ d: link(out(c), into(results[i === 2 ? 1 : 0]), vertical), tone: c.tone })),
    ];

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full" style={{ maxHeight: vertical ? undefined : 'max(300px, calc(100vh - 21rem))' }} fill="none">

            {lines.map(({ d }, i) => <path key={i} d={d} stroke="#CBD5E1" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />)}

            {/* the dots that travel along the lines */}
            {moving && lines.map(({ d, tone }, i) => (
                <circle key={i} r={vertical ? 4 : 5} fill={tone} opacity="0">
                    <animateMotion path={d} dur="3.2s" begin={`${(i * 0.37) % 3}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.88;1" dur="3.2s" begin={`${(i * 0.37) % 3}s`} repeatCount="indefinite" />
                </circle>
            ))}

            {/* the CRM name, on a clear disc so no line runs under it, with round waves spreading out from it */}
            <circle cx={centre[0]} cy={centre[1]} r="80" fill="#F4F5FA" stroke="#2563EB" strokeOpacity="0.28" strokeWidth="2" />
            {moving && [0, 1, 2].map((i) => (
                <circle key={i} cx={centre[0]} cy={centre[1]} r="80" stroke="#2563EB" strokeWidth="2" opacity="0">
                    <animate attributeName="r" values="80;150" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.4;0" dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                </circle>
            ))}
            <text textAnchor="middle" dominantBaseline="central" className="font-display" fontSize={vertical ? 30 : 34}>
                <tspan x={centre[0]} y={centre[1] - (vertical ? 17 : 19)} fill="#0B1030">ZappKode</tspan>
                <tspan x={centre[0]} y={centre[1] + (vertical ? 17 : 19)} fill="#2563EB">CRM</tspan>
            </text>

            {[...sources, ...team, ...results].map((chip) => (
                <g key={`${chip.label}-${chip.x}-${chip.y}`}>
                    <rect x={chip.x} y={chip.y} width={chip.w} height={chip.h} rx={chip.h / 2.4} fill="#fff" stroke={chip.tone} strokeOpacity="0.45" strokeWidth="2" />
                    {!vertical && <circle cx={chip.x + 22} cy={chip.y + chip.h / 2} r="6" fill={chip.tone} />}
                    <text
                        x={vertical ? chip.x + chip.w / 2 : chip.x + 40}
                        y={chip.y + chip.h / 2 + size * 0.36}
                        textAnchor={vertical ? 'middle' : 'start'}
                        fontSize={size}
                        fontWeight="600"
                        className="fill-slate-800"
                    >
                        {chip.label}
                    </text>
                </g>
            ))}
        </svg>
    );
}

export default function LeadFlow() {
    const box = useRef<HTMLDivElement>(null);
    const seen = useInView(box, { amount: 0.25 });
    const reduced = useReducedMotion();
    const moving = !reduced;

    // the dots only run while the picture is on screen
    useEffect(() => {
        box.current?.querySelectorAll('svg').forEach((svg) => (seen ? svg.unpauseAnimations() : svg.pauseAnimations()));
    }, [seen]);

    return (
        <div ref={box} role="img" aria-label={flow.label} className="py-1">
            <div className="hidden md:block"><Graphic vertical={false} moving={moving} /></div>
            <div className="mx-auto max-w-[380px] md:hidden"><Graphic vertical moving={moving} /></div>
        </div>
    );
}
