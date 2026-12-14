import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { animate } from 'framer-motion';
import { BALANCER, MOVE, SHOULDER, STAGE, UPPER, angleOf, dock, dragged, forearm, hose, joints, swing, touching, turn } from './cell';
import type { Grip } from './cell';
import { Base, Defs, Joint } from './robotParts';

// The arm that carries work between agents. It swings to whichever module `goal` names; `carrying`
// closes the grip on a data chip. The hand can also be taken and moved by the visitor.
// Joints are moved directly on the SVG, without re-rendering.

type Props = {
    goal: number;
    /** Changes when the arm is to go to `goal` again, after it has been moved by hand. */
    order: number;
    count: number;
    carrying: boolean;
    /** Move there at once, for keyboard picks and reduced motion. */
    instant: boolean;
    onArrive: (index: number) => void;
    onGrab: () => void;
    /** The gripper has been brought to a module by hand. */
    onReach: (index: number) => void;
    /** Let go: on a module, or somewhere else (null). */
    onDrop: (index: number | null) => void;
};

const grip = 'transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]';

/** One jaw of the gripper, drawn with its gripping face on y = 0. `side` is -1 above, 1 below. */
function Finger({ side, closed }: { side: 1 | -1; closed: boolean }) {
    return (
        <g className={grip} style={{ transform: `translateY(${side * (closed ? 9 : 18)}px)` }}>
            <g transform={`scale(1 ${side})`}>
                <path d="M24,2 H38 L56,1 V6 L40,11 H24 Z" fill="url(#rb-silver)" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
                <rect x="39" y="-1" width="16" height="3" rx="1" fill="#0F172A" />
            </g>
        </g>
    );
}

export default function RobotArm({ goal, order, count, carrying, instant, onArrive, onGrab, onReach, onDrop }: Props) {
    const upper = useRef<SVGGElement>(null);
    const fore = useRef<SVGGElement>(null);
    const foreBody = useRef<SVGPathElement>(null);
    const foreLight = useRef<SVGPathElement>(null);
    const foreHose = useRef<SVGGElement>(null);
    const balancer = useRef<SVGGElement>(null);
    const rod = useRef<SVGRectElement>(null);
    const hand = useRef<SVGGElement>(null);
    const handle = useRef<HTMLButtonElement>(null);
    const stage = useRef<SVGSVGElement>(null);
    const now = useRef<Grip>(dock(angleOf(goal))); // where the hand is
    const running = useRef<{ stop: () => void } | null>(null);
    const held = useRef<{ x: number; y: number } | null>(null); // from the pointer to the wrist, while dragging
    const reached = useRef<number | null>(null);
    const [tried, setTried] = useState(false);
    const latest = useRef({ onArrive, instant });
    useEffect(() => { latest.current = { onArrive, instant }; });

    const draw = useCallback((grip: Grip) => {
        const p = joints(grip);
        now.current = grip;
        upper.current?.setAttribute('transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${p.upper})`);
        fore.current?.setAttribute('transform', `translate(${p.elbow.x} ${p.elbow.y}) rotate(${p.fore})`);
        const shape = forearm(p.foreLength);
        foreBody.current?.setAttribute('d', shape.body);
        foreLight.current?.setAttribute('d', shape.light);
        foreHose.current?.querySelectorAll('path').forEach((path) => path.setAttribute('d', hose(p.foreLength)));
        hand.current?.setAttribute('transform', `translate(${grip.x} ${grip.y}) rotate(${grip.hand})`);
        const rad0 = (grip.hand * Math.PI) / 180;
        if (handle.current) {
            handle.current.style.left = `${((grip.x + 12 * Math.cos(rad0)) / STAGE.width) * 100}%`;
            handle.current.style.top = `${((grip.y + 12 * Math.sin(rad0)) / STAGE.height) * 100}%`;
        }

        // The balancing piston stretches between the base and a pin on the upper arm.
        const rad = (p.upper * Math.PI) / 180;
        const dx = SHOULDER.x + BALANCER.pin * Math.cos(rad) - BALANCER.x;
        const dy = SHOULDER.y + BALANCER.pin * Math.sin(rad) - BALANCER.y;
        balancer.current?.setAttribute('transform', `translate(${BALANCER.x} ${BALANCER.y}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`);
        rod.current?.setAttribute('width', String(Math.hypot(dx, dy)));
    }, []);

    useEffect(() => {
        const start = now.current;
        const to = angleOf(goal);
        const end = dock(to);
        const done = () => latest.current.onArrive(goal);
        const away = Math.hypot(end.x - start.x, end.y - start.y);
        if (latest.current.instant || away < 0.5) {
            draw(end);
            done();
            return;
        }
        // From one module to another it swings along the arc; from anywhere else it goes straight there.
        const from = -start.hand;
        const onArc = Math.hypot(start.x - dock(from).x, start.y - dock(from).y) < 0.5;
        const path = (t: number) => (onArc ? swing(from, to, t) : {
            x: start.x + (end.x - start.x) * t,
            y: start.y + (end.y - start.y) * t,
            hand: start.hand + turn(end.hand - start.hand) * t,
        });
        running.current = animate(0, 1, {
            duration: onArc ? MOVE / 1000 : Math.min(MOVE / 1000, Math.max(0.35, away / 300)),
            ease: [0.77, 0, 0.175, 1],
            onUpdate: (t) => draw(path(t)),
            onComplete: done,
        });
        return () => running.current?.stop();
    }, [goal, order, draw]);

    /** Puts the hand where the visitor takes it, and lights the module it touches. */
    const steer = (x: number, y: number) => {
        const grip = dragged(x, y);
        draw(grip);
        const module = touching(grip, count);
        if (module !== null && module !== reached.current) onReach(module);
        reached.current = module;
    };
    const take = () => {
        running.current?.stop();
        reached.current = null;
        setTried(true);
        onGrab();
    };
    /** A pointer's place on the stage, in the drawing's own units. */
    const pointOf = (e: PointerEvent) => {
        const box = stage.current!.getBoundingClientRect();
        return { x: ((e.clientX - box.left) * STAGE.width) / box.width, y: ((e.clientY - box.top) * STAGE.height) / box.height };
    };

    const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = pointOf(e);
        held.current = { x: now.current.x - p.x, y: now.current.y - p.y };
        take();
    };
    const onPointerMove = (e: PointerEvent) => {
        if (!held.current) return;
        const p = pointOf(e);
        steer(p.x + held.current.x, p.y + held.current.y);
    };
    const release = () => {
        if (!held.current) return;
        held.current = null;
        onDrop(touching(now.current, count));
    };
    const onKeyDown = (e: KeyboardEvent) => {
        const step = e.shiftKey ? 48 : 16;
        const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!move) return;
        e.preventDefault();
        take();
        steer(now.current.x + move[0], now.current.y + move[1]);
    };

    return (
        <>
        <svg ref={stage} viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            <Defs />
            <Base />

            <g ref={balancer}>
                <rect ref={rod} x="0" y="-4" height="8" rx="4" fill="url(#rb-silver)" />
                <rect x="-4" y="-10" width="78" height="20" rx="9" fill="url(#rb-graphite)" />
                <rect x="66" y="-11" width="9" height="22" rx="2" fill="url(#rb-silver)" />
                <circle r="6" fill="url(#rb-cap)" />
            </g>

            {/* upper arm */}
            <g ref={upper}>
                <path d={`M0,-34 C34,-36 58,-25 92,-23 L${UPPER},-20 V20 L92,23 C58,25 34,36 0,34 Z`} fill="url(#rb-orange)" stroke="#9A3412" strokeWidth="1.2" />
                <path d={`M46,-9 L${UPPER - 38},-7 Q${UPPER - 30},0 ${UPPER - 38},7 L46,9 Q38,0 46,-9 Z`} fill="#C2410C" opacity="0.55" />
                <path d={`M40,-24 L${UPPER - 26},-17`} stroke="#FFEDD5" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
                {[58, UPPER - 46].map((x) => <circle key={x} cx={x} cy="0" r="3.4" fill="url(#rb-cap)" />)}
                <path d={`M20,-30 C62,-54 ${UPPER - 62},-48 ${UPPER - 8},-22`} fill="none" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
                <path d={`M20,-30 C62,-54 ${UPPER - 62},-48 ${UPPER - 8},-22`} fill="none" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
                {[[20, -30], [UPPER - 8, -22]].map(([x, y]) => <rect key={x} x={x - 6} y={y - 5} width="12" height="10" rx="2" fill="url(#rb-silver)" />)}
            </g>

            {/* forearm, with its drive motor sticking out behind the elbow */}
            <g ref={fore}>
                <rect x="-50" y="-19" width="40" height="38" rx="7" fill="url(#rb-graphite)" />
                {[-43, -35, -27].map((x) => <rect key={x} x={x} y="-19" width="3" height="38" fill="#020617" opacity="0.55" />)}
                <rect x="-55" y="-11" width="7" height="22" rx="2" fill="url(#rb-silver)" />
                <path ref={foreBody} fill="url(#rb-orange)" stroke="#9A3412" strokeWidth="1.2" />
                <path ref={foreLight} fill="none" stroke="#FFEDD5" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
                <g ref={foreHose} fill="none" strokeLinecap="round">
                    <path stroke="#0F172A" strokeWidth="6" />
                    <path stroke="#64748B" strokeWidth="1.4" />
                </g>
                <Joint r={28} />
            </g>

            <g transform={`translate(${SHOULDER.x} ${SHOULDER.y})`}>
                <Joint r={40} />
            </g>

            {/* wrist, camera and gripper, pointing along +x */}
            <g ref={hand}>
                {/* sensor beam onto the module while the hand is free */}
                <path d="M56,0 L80,-22 V22 Z" fill="url(#rb-beam)" opacity={carrying ? 0 : 1} style={{ transition: 'opacity 200ms ease' }} />
                <circle r="17" fill="url(#rb-cap)" />
                <rect x="-6" y="-15" width="16" height="30" rx="4" fill="url(#rb-graphite)" />
                <rect x="-1" y="-15" width="3" height="30" fill="#2563EB" />
                <rect x="9" y="-19" width="6" height="38" rx="2" fill="url(#rb-silver)" />
                <Finger side={-1} closed={carrying} />
                <Finger side={1} closed={carrying} />
                <rect x="13" y="-21" width="18" height="42" rx="6" fill="url(#rb-silver)" stroke="#334155" strokeWidth="1.2" />
                {[-14, 14].map((y) => <circle key={y} cx="22" cy={y} r="2.6" fill="url(#rb-cap)" />)}
                <rect x="9" y="-35" width="22" height="15" rx="4" fill="url(#rb-graphite)" />
                <circle cx="31" cy="-27.5" r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                <circle cx="31" cy="-27.5" r="4" fill="url(#rb-lens)" />
                <g opacity={carrying ? 1 : 0} style={{ transition: 'opacity 150ms ease' }}>
                    {[36, 41, 46].map((x) => <rect key={x} x={x} y="-11" width="2" height="22" fill="#94A3B8" />)}
                    <rect x="33" y="-8" width="18" height="16" rx="3" fill="url(#rb-lens)" stroke="#0369A1" strokeWidth="1" />
                </g>
            </g>
        </svg>

        {/* what the visitor takes hold of: it rides on the hand */}
        <button
            ref={handle}
            type="button"
            aria-label="Robot hand. Drag it, or move it with the arrow keys."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={release}
            onPointerCancel={release}
            onKeyDown={onKeyDown}
            onClick={(e) => { if (e.detail === 0) onDrop(touching(now.current, count)); }}
            className="absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none rounded-full border-2 border-dashed border-blue-600/0 outline-none transition-colors duration-200 hover:border-blue-600/70 focus-visible:border-blue-600 active:cursor-grabbing active:border-blue-600 md:h-16 md:w-16"
        >
            {!tried && (
                <>
                    <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full border-2 border-blue-600/50 [animation-duration:1.8s] motion-reduce:animate-none" />
                    <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0B1030] px-3 py-1 text-[12px] font-bold text-white shadow-lg">Drag me</span>
                </>
            )}
        </button>
        </>
    );
}
