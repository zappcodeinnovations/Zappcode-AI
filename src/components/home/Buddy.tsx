import { useEffect, useId, useRef } from 'react';
import { useInView } from 'framer-motion';
import full from '../../assets/buddy/full.webp';
import worker from '../../assets/buddy/worker.webp';
import head from '../../assets/buddy/head.webp';
import gear from '../../assets/buddy/gear.webp';
import peek from '../../assets/buddy/peek.webp';

// The little Zappcode robot that sits at the edges of the homepage.
// Its eyes and body lean towards the pointer. All positions below are in the
// original picture's pixels, so the eyes and gear line up in every pose.

// The older pictures share one drawing of the eyes; the peeking robot has its own.
const eyes = [
    'M487.5 428 C492 408 505 395.5 520 395.5 C535 395.5 546 408 551 422.5',
    'M624 415 C628 396 639 382.5 652 382.5 C666 382.5 677 396 681 409.5',
];
const face = { eyes, width: 15, glow: 26, reach: [30, 22], beacon: [520, 172, 34], lean: 7 };

const poses = {
    full: { src: full, box: [189, 48, 966, 1072], gear: true, ...face },
    worker: { src: worker, box: [189, 127, 714, 993], gear: true, ...face },
    head: { src: head, box: [281, 138, 482, 439], gear: false, ...face },
    // Holding on to the edge of the page, so it leans less than the free-floating ones.
    peek: {
        src: peek, box: [369, 17, 741, 989], gear: false,
        eyes: ['M723 427 C732 409 750 399 773 399 C800 399 822 425 828 463', 'M916 505 C924 491 940 483 959 483 C982 483 998 508 1002 546'],
        width: 24, glow: 42, reach: [26, 22], beacon: [987, 92, 55], lean: 4,
    },
};

type Props = {
    pose: keyof typeof poses;
    /** Where it sits and how wide it is. */
    className: string;
    /** The side it slides in from. */
    from: 'left' | 'right';
    /** Degrees of lean, for a robot peeking round an edge. */
    tilt?: number;
};

export default function Buddy({ pose, className, from, tilt = 0 }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.2 });
    const arrived = useInView(ref, { once: true, amount: 0.2 });
    const { src, box, gear: hasGear, eyes: arcs, width: stroke, glow, reach, beacon, lean } = poses[pose];
    const badge = useId();
    const [x, y, width, height] = box;
    // The peeking robot is drawn for the left edge; on the right it is turned round.
    const mirror = pose === 'peek' && from === 'right' ? `matrix(-1 0 0 1 ${2 * x + width} 0)` : undefined;

    // Where the pointer is, relative to the robot's face, as --lx and --ly between -1 and 1.
    useEffect(() => {
        const el = ref.current;
        if (!el || !inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let frame = 0;
        const follow = (event: PointerEvent) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                const dx = event.clientX - (r.left + r.width / 2);
                const dy = event.clientY - (r.top + r.height * 0.35);
                const span = Math.max(Math.hypot(dx, dy), 320);
                el.style.setProperty('--lx', (dx / span).toFixed(3));
                el.style.setProperty('--ly', (dy / span).toFixed(3));
            });
        };
        window.addEventListener('pointermove', follow, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('pointermove', follow);
        };
    }, [inView]);

    return (
        // The outer box never moves, so it can tell when the robot's spot is on screen.
        <div ref={ref} aria-hidden="true" data-buddy={pose} className={`pointer-events-none absolute z-20 ${className}`}>
            <div className={`transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${arrived ? 'translate-x-0 opacity-100' : `opacity-0 ${from === 'left' ? '-translate-x-16' : 'translate-x-16'}`}`}>
                <div className="ai-float">
                    <div
                        className={`transition-transform duration-300 ease-out ${pose === 'peek' ? (from === 'left' ? 'origin-left' : 'origin-right') : ''}`}
                        style={{ transform: `translate(calc(var(--lx, 0) * 6px), calc(var(--ly, 0) * 4px)) rotate(calc(var(--lx, 0) * ${lean}deg + ${tilt}deg))` }}
                    >
                        <svg viewBox={`${x} ${y} ${width} ${height}`} className="block h-auto w-full overflow-visible" fill="none">
                            <g transform={mirror}>
                                <image href={src} x={x} y={y} width={width} height={height} />
                                {mirror && (
                                    // turning the robot round would also reverse the </> on its chest: put that back
                                    <>
                                        <clipPath id={badge}><ellipse cx="577" cy="748" rx="50" ry="40" /></clipPath>
                                        <g clipPath={`url(#${badge})`}>
                                            <image href={src} x={x} y={y} width={width} height={height} transform="matrix(-1 0 0 1 1154 0)" />
                                        </g>
                                    </>
                                )}
                                {hasGear && <image href={gear} x="566" y="856" width="203" height="203" className="ai-gear" style={{ transformOrigin: '667.5px 957.5px' }} />}
                                <circle cx={beacon[0]} cy={beacon[1]} r={beacon[2]} fill="#FDBA74" className="ai-beacon" opacity="0" style={{ filter: 'blur(14px)' }} />
                            </g>
                            <g
                                className="transition-transform duration-150 ease-out"
                                style={{ transform: `translate(calc(var(--lx, 0) * ${reach[0]}px), calc(var(--ly, 0) * ${reach[1]}px))` }}
                                strokeLinecap="round"
                            >
                                <g transform={mirror}>
                                    {arcs.map((d) => (
                                        <g key={d} className="ai-blink [transform-box:fill-box] [transform-origin:center]">
                                            <path d={d} stroke="#1D6FFF" strokeWidth={glow} strokeOpacity="0.75" style={{ filter: 'blur(7px)' }} />
                                            <path d={d} stroke="#E4F7FF" strokeWidth={stroke} />
                                        </g>
                                    ))}
                                </g>
                            </g>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
}
