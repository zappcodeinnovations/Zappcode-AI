import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { backdrop, layers, SCENE_RATIO } from './aboutSceneLayers';

// The About banner as a real 3D scene. The illustration is cut into layers (the forecast screen, the
// podium, the robot and eight floating cards). Each sits at its own depth, the whole scene turns
// with the pointer so the layers slide past one another, and the cards float gently.

const PERSPECTIVE = 70;        // in cqw: how far the viewer is from the scene
const DEPTH_UNIT = 0.06;       // one z unit, in cqw
const CENTRE = '72% 58%';      // the robot: the scene turns about this point

// How long each layer bobs for, and how far (in cqw). Layers not listed here stay still.
const bob: Record<string, [seconds: number, distance: number, delay: number]> = {
    robot: [4.6, 0.7, 0],
    target: [5.2, 1, 0.4],
    sparkle: [6, 1.2, 1.1],
    brain: [5.6, 0.9, 0.7],
    data: [6.4, 1.1, 1.6],
    bars: [5.4, 1, 0.2],
    donut: [6.8, 0.8, 1.3],
    advice: [7.2, 0.7, 0.5],
    done: [5.8, 1.1, 0.9],
};

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export default function AboutScene3D() {
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const box = root.current;
        const scene = stage.current;
        if (!box || !scene || reduced) return;
        const pointer = { x: 0, y: 0, at: -Infinity };
        const turn = { y: 0, x: 0 };
        let frame = 0;
        let last = 0;
        let visible = true;

        const move = (event: PointerEvent) => {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            pointer.at = performance.now();
        };
        window.addEventListener('pointermove', move, { passive: true });
        const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        seen.observe(box);

        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (!visible) { last = now; return; }
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
            last = now;
            let toY = Math.sin(now / 2400) * 4;                 // drifts by itself
            let toX = Math.sin(now / 3300) * 2;
            if (now - pointer.at < 4000) {
                const r = box.getBoundingClientRect();
                toY = clamp((pointer.x - (r.left + r.width * 0.72)) / (window.innerWidth * 0.5)) * 10;
                toX = -clamp((pointer.y - (r.top + r.height * 0.55)) / (window.innerHeight * 0.5)) * 6;
            }
            const ease = 1 - Math.exp(-dt * 3);
            turn.y += (toY - turn.y) * ease;
            turn.x += (toX - turn.x) * ease;
            scene.style.transform = `rotateY(${turn.y.toFixed(2)}deg) rotateX(${turn.x.toFixed(2)}deg)`;
        };
        frame = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(frame);
            seen.disconnect();
            window.removeEventListener('pointermove', move);
            scene.style.transform = '';
        };
    }, [reduced]);

    return (
        // Fills the box the way `background-size: contain` and `background-position: right` would.
        <div className="flex h-full items-center justify-end">
            <div
                ref={root}
                role="img"
                aria-label="An AI robot beside a demand forecast, an AI recommendation and floating icons for data, targets and insight"
                className="relative w-[min(100cqw,calc(100cqh*var(--ratio)))] [container-type:inline-size]"
                style={{ aspectRatio: SCENE_RATIO, '--ratio': SCENE_RATIO, perspective: `${PERSPECTIVE}cqw`, perspectiveOrigin: CENTRE } as React.CSSProperties}
            >
                {/* its edges melt into the page, so the picture has no visible border */}
                <img
                    src={backdrop}
                    alt=""
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_14%),linear-gradient(270deg,transparent,#000_5%),linear-gradient(0deg,transparent,#000_10%),linear-gradient(180deg,transparent,#000_6%)]"
                />
                <div ref={stage} className="absolute inset-0 [transform-style:preserve-3d]" style={{ transformOrigin: CENTRE }}>
                    {layers.map(({ name, src, x, y, w, h, z }) => {
                        const float = bob[name];
                        // moving a layer towards the viewer makes it look bigger, so shrink it to keep its size
                        const keepSize = (PERSPECTIVE - z * DEPTH_UNIT) / PERSPECTIVE;
                        return (
                            <img
                                key={name}
                                src={src}
                                alt=""
                                draggable={false}
                                className={`absolute select-none ${float ? 'about-bob' : ''}`}
                                style={{
                                    left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`,
                                    transform: `translateZ(${z * DEPTH_UNIT}cqw) scale(${keepSize.toFixed(4)})`,
                                    ...(float ? { '--bob-t': `${float[0]}s`, '--bob-d': `${float[2]}s`, '--bob': float[1] } : {}),
                                } as React.CSSProperties}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
