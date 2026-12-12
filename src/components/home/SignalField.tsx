import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { COLOURS, buildGraph } from './neuralGraph';

// Hero background. Signals travel through a neural network into a human brain, and the
// visitor's pointer joins in as one more neuron with its own path to the brain.

type Signal = { from: number; to: number; t: number; speed: number; inward: boolean }; // from -1 = the pointer

const REACH = 200; // how far the pointer reaches for neurons, in px

export default function SignalField() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pausedRef = useRef(false);
    const wakeRef = useRef<() => void>(() => { });
    const [paused, setPaused] = useState(false);
    const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const host = canvas?.parentElement; // the canvas sits behind the text, so listen on the banner
        if (!canvas || !ctx || !host) return;

        let graph = buildGraph(1, 1);
        let signals: Signal[] = [];
        let width = 0;
        let height = 0;
        let frame = 0;
        let last = 0;
        let time = 0;
        let idle = 0;
        let thought = 0;
        let visible = true;
        const target = { x: 0, y: 0, on: false };
        const cursor = { x: 0, y: 0 };
        let near: { id: number; d: number }[] = [];

        const pick = (list: number[]) => list[Math.floor(Math.random() * list.length)];

        // Send a signal one link further, towards the brain's centre or away from it.
        const forward = (from: number, inward: boolean, speed: number) => {
            const { neurons } = graph;
            const options = neurons[from].links.filter((i) => inward ? neurons[i].hops < neurons[from].hops : neurons[i].hops > neurons[from].hops);
            if (options.length && signals.length < 160) signals.push({ from, to: pick(options), t: 0, speed, inward });
        };

        const update = (dt: number) => {
            const { neurons } = graph;
            time += dt;

            // The network fires on its own, and now and then the brain answers back.
            idle += dt;
            while (idle > 7) {
                idle -= 7;
                const i = Math.floor(Math.random() * neurons.length);
                if (neurons[i].hops > 2) forward(i, true, 0.045);
                const core = neurons.findIndex((n) => n.hops === 0);
                if (Math.random() < 0.3) forward(core, false, 0.07);
            }

            thought += dt;
            if (target.on && near.length && thought > 6) {
                thought = 0;
                signals.push({ from: -1, to: pick(near.map((n) => n.id)), t: 0, speed: 0.07, inward: true });
            }

            signals = signals.filter((s) => {
                s.t += s.speed * dt;
                if (s.t < 1) return true;
                neurons[s.to].glow = 1;
                if (s.inward || Math.random() < 0.7) forward(s.to, s.inward, s.speed);
                return false;
            });

            for (const n of neurons) n.glow *= Math.pow(0.95, dt);
        };

        // Move every neuron to its place for this frame and find the ones the pointer touches.
        const settle = () => {
            const drift = still ? 0 : 1;
            cursor.x += (target.x - cursor.x) * (still ? 1 : 0.28);
            cursor.y += (target.y - cursor.y) * (still ? 1 : 0.28);
            near = [];
            graph.neurons.forEach((n, id) => {
                const range = n.brain ? 0.8 : 7;
                n.x = n.homeX + Math.sin(time * 0.012 + n.phase) * range * drift;
                n.y = n.homeY + Math.cos(time * 0.01 + n.phase * 1.3) * range * drift;
                if (!target.on) return;
                const dx = cursor.x - n.x;
                const dy = cursor.y - n.y;
                const d = Math.hypot(dx, dy);
                if (d >= REACH) return;
                const pull = (1 - d / REACH) * (n.brain ? 0.06 : 0.16) * drift;
                n.x += dx * pull;
                n.y += dy * pull;
                near.push({ id, d });
            });
            near.sort((a, b) => a.d - b.d);
            near = near.slice(0, 8);
        };

        const draw = () => {
            const { neurons, edges } = graph;
            ctx.clearRect(0, 0, width, height);

            // Synapses, one path per colour and weight to keep drawing cheap.
            ctx.lineWidth = 1;
            for (const contour of [false, true]) {
                COLOURS.forEach((colour, c) => {
                    ctx.beginPath();
                    for (const e of edges) {
                        const a = neurons[e.a];
                        if (e.contour !== contour || a.colour !== c) continue;
                        const b = neurons[e.b];
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                    }
                    ctx.strokeStyle = colour;
                    ctx.globalAlpha = contour ? 0.6 : 0.17;
                    ctx.stroke();
                });
            }

            if (target.on && near.length) {
                // Dendrites reaching from the pointer to the neurons around it.
                ctx.strokeStyle = '#A5F3FC';
                for (const { id, d } of near) {
                    const n = neurons[id];
                    n.glow = Math.max(n.glow, 1 - d / REACH);
                    const bend = (id % 2 ? 1 : -1) * 0.18;
                    ctx.globalAlpha = 0.2 + (1 - d / REACH) * 0.6;
                    ctx.beginPath();
                    ctx.moveTo(cursor.x, cursor.y);
                    ctx.quadraticCurveTo((cursor.x + n.x) / 2 - (n.y - cursor.y) * bend, (cursor.y + n.y) / 2 + (n.x - cursor.x) * bend, n.x, n.y);
                    ctx.stroke();
                }

                // The path from the pointer into the mind.
                let at = near[0].id;
                ctx.beginPath();
                ctx.moveTo(cursor.x, cursor.y);
                ctx.lineTo(neurons[at].x, neurons[at].y);
                while (neurons[at].hops > 0) {
                    const next = neurons[at].links.find((i) => neurons[i].hops < neurons[at].hops);
                    if (next === undefined) break;
                    at = next;
                    neurons[at].glow = Math.max(neurons[at].glow, 0.45);
                    ctx.lineTo(neurons[at].x, neurons[at].y);
                }
                ctx.lineJoin = 'round';
                ctx.strokeStyle = '#22D3EE';
                ctx.globalAlpha = 0.25;
                ctx.lineWidth = 5;
                ctx.stroke();
                ctx.globalAlpha = 0.95;
                ctx.lineWidth = 1.6;
                ctx.setLineDash([10, 6]);
                ctx.lineDashOffset = -time * 0.9;
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.lineWidth = 1;
            }

            // Signals in flight, each with a short tail.
            for (const s of signals) {
                const b = neurons[s.to];
                const a = s.from < 0 ? cursor : neurons[s.from];
                const x = a.x + (b.x - a.x) * s.t;
                const y = a.y + (b.y - a.y) * s.t;
                const tail = Math.max(0, s.t - 0.35);
                ctx.strokeStyle = COLOURS[b.colour];
                ctx.globalAlpha = 0.9;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail);
                ctx.lineTo(x, y);
                ctx.stroke();
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
            }

            for (const n of neurons) {
                ctx.fillStyle = COLOURS[n.colour];
                if (n.glow > 0.05) {
                    const halo = n.size + 10 * n.glow;
                    ctx.globalAlpha = 0.3 * n.glow;
                    ctx.fillRect(n.x - halo / 2, n.y - halo / 2, halo, halo);
                }
                const size = n.size + 1.6 * n.glow;
                ctx.globalAlpha = Math.min(1, (n.brain ? 0.9 : 0.6) + n.glow);
                ctx.fillRect(n.x - size / 2, n.y - size / 2, size, size);
            }

            if (target.on) {
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(cursor.x - 4, cursor.y - 4, 8, 8);
                ctx.strokeStyle = '#22D3EE';
                ctx.strokeRect(cursor.x - 10, cursor.y - 10, 20, 20);
            }
            ctx.globalAlpha = 1;
        };

        const running = () => visible && !still && !pausedRef.current;

        const render = (dt: number) => {
            settle();
            if (dt) update(dt);
            draw();
        };

        const loop = (now: number) => {
            frame = 0;
            if (!running()) return;
            const dt = last ? Math.min((now - last) / 16.7, 3) : 1;
            last = now;
            render(dt);
            frame = requestAnimationFrame(loop);
        };

        // Resume the animation, or redraw a single frame when it is not meant to move.
        const wake = () => {
            if (!running()) {
                render(0);
                return;
            }
            if (!frame) {
                last = 0;
                frame = requestAnimationFrame(loop);
            }
        };
        wakeRef.current = wake;

        const build = () => {
            const box = canvas.getBoundingClientRect();
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            width = box.width;
            height = box.height;
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            graph = buildGraph(width, height);
            signals = [];
            // Start with the network already busy.
            for (let i = 0; i < 60; i++) update(1);
            render(0);
            wake();
        };

        const onMove = (e: PointerEvent) => {
            const box = canvas.getBoundingClientRect();
            target.x = e.clientX - box.left;
            target.y = e.clientY - box.top;
            if (!target.on) {
                cursor.x = target.x;
                cursor.y = target.y;
                target.on = true;
            }
            wake();
        };
        const onLeave = () => { target.on = false; wake(); };

        const resize = new ResizeObserver(() => {
            // Mobile browsers change the height a little while scrolling; ignore that.
            const box = canvas.getBoundingClientRect();
            if (Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 60) build();
        });
        const sight = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) wake();
        });

        build();
        resize.observe(canvas);
        sight.observe(canvas);
        host.addEventListener('pointermove', onMove);
        host.addEventListener('pointerdown', onMove);
        host.addEventListener('pointerleave', onLeave);
        host.addEventListener('pointercancel', onLeave);

        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            sight.disconnect();
            host.removeEventListener('pointermove', onMove);
            host.removeEventListener('pointerdown', onMove);
            host.removeEventListener('pointerleave', onLeave);
            host.removeEventListener('pointercancel', onLeave);
        };
    }, [still]);

    const toggle = () => {
        pausedRef.current = !paused;
        setPaused(!paused);
        wakeRef.current();
    };

    return (
        <>
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full" />
            {!still && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={paused ? 'Play background animation' : 'Pause background animation'}
                    className="absolute bottom-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 bg-[#07081A]/70 text-slate-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                    {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                </button>
            )}
        </>
    );
}
