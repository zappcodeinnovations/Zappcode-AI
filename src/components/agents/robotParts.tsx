import { BALANCER } from './cell';

// The fixed parts and shading of the robot arm: metal gradients, the bolted base and the joints.

export function Defs() {
    // Each runs across its part, light on top and dark underneath, which reads as a round surface.
    const shaded = [
        ['rb-orange', ['#FDBA74', '#FB923C', '#F97316', '#9A3412']],
        ['rb-graphite', ['#64748B', '#334155', '#1E293B', '#020617']],
        ['rb-silver', ['#FFFFFF', '#E2E8F0', '#94A3B8', '#475569']],
    ] as const;
    const stops = [0, 0.22, 0.6, 1];
    return (
        <defs>
            {shaded.map(([id, colors]) => (
                <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    {colors.map((color, i) => <stop key={color} offset={stops[i]} stopColor={color} />)}
                </linearGradient>
            ))}
            {/* the same shading turned upright, for the base */}
            {shaded.map(([id, colors]) => (
                <linearGradient key={id} id={`${id}-v`} x1="0" y1="0" x2="1" y2="0">
                    {[colors[3], colors[0], colors[2], colors[3]].map((color, i) => <stop key={i} offset={[0, 0.3, 0.7, 1][i]} stopColor={color} />)}
                </linearGradient>
            ))}
            <radialGradient id="rb-cap" cx="0.35" cy="0.3" r="0.75">
                <stop offset="0" stopColor="#94A3B8" />
                <stop offset="0.45" stopColor="#334155" />
                <stop offset="1" stopColor="#020617" />
            </radialGradient>
            <radialGradient id="rb-lens" cx="0.35" cy="0.3" r="0.75">
                <stop offset="0" stopColor="#E0F2FE" />
                <stop offset="0.35" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#075985" />
            </radialGradient>
            <radialGradient id="rb-shadow">
                <stop offset="0" stopColor="#0F172A" stopOpacity="0.35" />
                <stop offset="1" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rb-beam" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#0EA5E9" stopOpacity="0.45" />
                <stop offset="1" stopColor="#0EA5E9" stopOpacity="0.05" />
            </linearGradient>
        </defs>
    );
}

export function Base() {
    return (
        <>
            <ellipse cx="400" cy="627" rx="175" ry="13" fill="url(#rb-shadow)" />
            {/* floor plate, bolted down */}
            <rect x="296" y="610" width="208" height="17" rx="5" fill="url(#rb-graphite)" />
            {[312, 340, 460, 488].map((x) => <circle key={x} cx={x} cy="618" r="4" fill="url(#rb-silver)" />)}
            {/* fixed column */}
            <path d="M332,611 L346,562 H454 L468,611 Z" fill="url(#rb-graphite-v)" />
            {[370, 385, 400].map((x, i) => (
                <circle key={x} cx={x} cy="590" r="3.5" fill="#38BDF8" className="animate-pulse motion-reduce:animate-none" style={{ animationDelay: `${i * 250}ms` }} />
            ))}
            {/* swivel ring */}
            <rect x="340" y="550" width="120" height="14" rx="4" fill="url(#rb-silver-v)" />
            {/* turret that carries the shoulder */}
            <path d="M350,551 L358,510 Q362,492 380,488 L420,488 Q438,492 442,510 L450,551 Z" fill="url(#rb-orange-v)" stroke="#9A3412" strokeWidth="1.2" />
            <rect x="366" y="533" width="68" height="4" rx="2" fill="#2563EB" />
            <circle cx={BALANCER.x} cy={BALANCER.y} r="10" fill="url(#rb-cap)" />
        </>
    );
}

/** A motor joint: orange casing, bolted graphite cover and a status light. */
export function Joint({ r }: { r: number }) {
    return (
        <>
            <circle r={r} fill="url(#rb-orange)" stroke="#9A3412" strokeWidth="1.2" />
            <circle r={r * 0.76} fill="url(#rb-silver)" />
            <circle r={r * 0.68} fill="url(#rb-cap)" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
                <circle key={deg} cx={r * 0.5 * Math.cos((deg * Math.PI) / 180)} cy={r * 0.5 * Math.sin((deg * Math.PI) / 180)} r={r * 0.075} fill="url(#rb-silver)" />
            ))}
            <circle r={r * 0.24} fill="#0F172A" stroke="#2563EB" strokeWidth={r * 0.08} />
            <circle r={r * 0.1} fill="#38BDF8" />
        </>
    );
}
