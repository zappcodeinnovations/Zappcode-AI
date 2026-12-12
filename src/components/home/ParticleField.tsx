import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ripple, sway } from './ripple';

// The banner's background: a ring of tiny dashes in the logo's colours that sends out waves on its
// own and follows the cursor, with a few faint dots scattered over the rest of the white. A tap sends a wave through it.

const COLOURS = ['#F97316', '#EC4899', '#9333EA', '#4F46E5', '#2563EB', '#0EA5E9', '#4F46E5', '#9333EA'];
const GAP = 24;      // between rings
const SPACING = 24;  // between dashes on a ring

type Dash = { angle: number; radius: number; seed: number };

export default function ParticleField({ on }: { on: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const shown = useRef(on);
    const reduced = useReducedMotion();

    useEffect(() => { shown.current = on; }, [on]);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        let width = 0;
        let height = 0;
        let frame = 0;
        let last = 0;
        let time = 0;
        let grow = reduced ? 1 : 0;   // the ring opens out when it first appears
        let visible = true;
        let dashes: Dash[] = [];
        let dots: { x: number; y: number; colour: string }[] = [];
        const pointer = { x: 0, y: 0, on: false };
        const centre = { x: 0, y: 0 };

        const draw = (dt: number) => {
            time += dt;
            if (shown.current || reduced) grow += (1 - grow) * (reduced ? 1 : 1 - Math.exp(-dt * 1.6));

            // the ring drifts by itself until the cursor takes it along
            const toX = pointer.on ? pointer.x : width / 2 + Math.sin(time * 0.33) * width * 0.11;
            const toY = pointer.on ? pointer.y : height / 2 + Math.cos(time * 0.41) * height * 0.08;
            const ease = 1 - Math.exp(-dt * 2.2);
            centre.x += (toX - centre.x) * ease;
            centre.y += (toY - centre.y) * ease;

            const box = canvas.getBoundingClientRect();
            const now = performance.now();
            const rippling = !reduced && now - ripple.at < 5100;
            const push = (x: number, y: number) => (rippling ? sway(box.left + x, box.top + y, now) : null);

            ctx.clearRect(0, 0, width, height);
            ctx.lineCap = 'round';

            ctx.globalAlpha = 0.35 * grow;
            for (const dot of dots) {
                const w = push(dot.x, dot.y);
                ctx.fillStyle = dot.colour;
                ctx.fillRect(dot.x + (w?.dx ?? 0), dot.y + (w?.dy ?? 0), 1.6, 1.6);
            }

            const band = Math.min(width, height) * (0.39 + 0.035 * Math.sin(time * 0.9)) * (0.35 + 0.65 * grow);
            const soft = Math.min(width, height) * 0.11;
            // waves leave the middle of the ring one after another, with or without a cursor
            const reach = Math.min(width, height) * 0.95;
            const fronts = [0, 0.5].map((shift) => ((time * 0.3 + shift) % 1) * reach);
            for (const dash of dashes) {
                const off = (dash.radius - band) / soft;
                let wave = 0;
                for (const front of fronts) {
                    const near = (dash.radius - front) / 45;
                    wave += Math.exp(-near * near) * Math.min(1, front / 120) * Math.max(0, 1 - front / reach);
                }
                const alpha = Math.min(1, Math.exp(-off * off) + wave * 0.9) * grow;
                if (alpha < 0.12) continue;
                const angle = dash.angle + Math.sin(time * 0.25 + dash.radius * 0.01) * 0.06;
                const radius = dash.radius + 6 * Math.sin(dash.radius * 0.03 - time * 2 + angle * 3) + 14 * wave;
                const cos = Math.cos(angle);
                const sin = Math.sin(angle);
                let x = centre.x + cos * radius * 1.2;
                let y = centre.y + sin * radius;
                if (x < -10 || y < -10 || x > width + 10 || y > height + 10) continue;
                const w = push(x, y);
                if (w) { x += w.dx; y += w.dy; }
                const turn = (angle / (Math.PI * 2) + time * 0.02 + 10) % 1;
                const long = 0.5 + 2.5 * alpha * (0.5 + dash.seed);
                ctx.globalAlpha = Math.min(0.75, alpha);
                ctx.strokeStyle = COLOURS[Math.floor(turn * COLOURS.length)];
                ctx.lineWidth = 1.2 + alpha * 0.8;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + cos * long, y + sin * long);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        };

        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (!visible) { last = now; return; }
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
            last = now;
            draw(dt);
        };

        const fill = () => {
            dashes = [];
            const reach = Math.hypot(width, height) * 0.75;
            for (let radius = 40; radius < reach; radius += GAP) {
                const count = Math.floor((Math.PI * 2 * radius) / SPACING);
                for (let i = 0; i < count; i++) {
                    dashes.push({ angle: ((i + Math.random() * 0.5) / count) * Math.PI * 2, radius: radius + (Math.random() - 0.5) * 10, seed: Math.random() });
                }
            }
            dots = Array.from({ length: Math.round((width * height) / 11000) }, () => ({ x: Math.random() * width, y: Math.random() * height, colour: COLOURS[Math.floor(Math.random() * COLOURS.length)] }));
            centre.x = width / 2;
            centre.y = height / 2;
        };

        const size = new ResizeObserver(() => {
            const scale = Math.min(window.devicePixelRatio, 2);
            const fresh = Math.abs(canvas.clientWidth - width) > 1;
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            if (fresh) fill();
            if (reduced) draw(0);
        });
        size.observe(canvas);
        const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        sight.observe(canvas);

        const move = (event: PointerEvent) => {
            const box = canvas.getBoundingClientRect();
            pointer.x = event.clientX - box.left;
            pointer.y = event.clientY - box.top;
            pointer.on = pointer.y >= 0 && pointer.y <= box.height;
        };
        const leave = () => { pointer.on = false; };
        if (!reduced) {
            window.addEventListener('pointermove', move, { passive: true });
            window.addEventListener('pointerdown', move, { passive: true });
            document.documentElement.addEventListener('pointerleave', leave);
            frame = requestAnimationFrame(loop);
        }

        return () => {
            cancelAnimationFrame(frame);
            size.disconnect();
            sight.disconnect();
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', move);
            document.documentElement.removeEventListener('pointerleave', leave);
        };
    }, [reduced]);

    return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
