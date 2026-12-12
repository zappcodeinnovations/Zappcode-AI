import { ripple, sway } from './ripple';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

// Banner background: a cloud of neurons in 3D. It sways slowly and turns with the pointer,
// near cells are large and bright, far ones small and faint, and signals jump between them.
// Drawn on a plain 2D canvas with a simple perspective projection.

type V = { x: number; y: number; z: number };
type Cell = V & { size: number; warm: boolean; glow: number; links: number[]; hairs: V[] };
type Link = { a: number; b: number; bend: V };
type Pulse = { link: number; from: number; t: number; speed: number };
type Seen = { x: number; y: number; scale: number };

const COOL = '37,99,235';
const WARM = '234,88,12';
const CAMERA = 3.2; // distance from the camera to the middle of the cloud

const spread = (n: number) => (Math.random() - 0.5) * n;

// Cells fill a wide, shallow box, kept a little apart from each other.
function grow(count: number) {
    const cells: Cell[] = [];
    for (let tries = 0; cells.length < count && tries < count * 40; tries++) {
        const p = { x: spread(5.4), y: spread(2.9), z: spread(2.4) };
        if (cells.some((c) => Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) < 0.34)) continue;
        cells.push({
            ...p,
            size: Math.random() < 0.1 ? 2.1 : 0.8 + Math.random() * 0.6,
            warm: Math.random() < 0.12,
            glow: 0,
            links: [],
            hairs: Array.from({ length: 3 }, () => ({ x: spread(0.34), y: spread(0.34), z: spread(0.34) })),
        });
    }

    // Each cell reaches to its three nearest neighbours.
    const links: Link[] = [];
    const joined = new Set<string>();
    cells.forEach((cell, a) => {
        cells
            .map((other, b) => ({ b, d: Math.hypot(other.x - cell.x, other.y - cell.y, other.z - cell.z) }))
            .filter(({ b, d }) => b !== a && d < 1.1)
            .sort((m, n) => m.d - n.d)
            .slice(0, 3)
            .forEach(({ b }) => {
                const key = a < b ? `${a}-${b}` : `${b}-${a}`;
                if (joined.has(key)) return;
                joined.add(key);
                cell.links.push(links.length);
                cells[b].links.push(links.length);
                links.push({ a, b, bend: { x: spread(0.3), y: spread(0.3), z: spread(0.3) } });
            });
    });
    return { cells, links };
}

// A soft round glow, drawn once and stamped for every cell.
function sprite(colour: string) {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${colour},1)`);
        g.addColorStop(0.14, `rgba(${colour},0.9)`);
        g.addColorStop(0.4, `rgba(${colour},0.22)`);
        g.addColorStop(1, `rgba(${colour},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
    }
    return canvas;
}

// `logo` draws the neurons in the logo's purple and pink instead of blue and orange.
export default function NeuronField3D({ logo = false }: { logo?: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        let width = 0;
        let height = 0;
        let frame = 0;
        let last = 0;
        let time = 0;
        let wait = 0;
        let visible = true;
        let { cells, links } = grow(1);
        let pulses: Pulse[] = [];
        const pointer = { x: 0, y: 0, on: false };
        const view = { x: 0, y: 0 };
        const COOL_RGB = logo ? '147,51,234' : COOL;
        const WARM_RGB = logo ? '236,72,153' : WARM;
        const cool = sprite(COOL_RGB);
        const warm = sprite(WARM_RGB);

        const fire = (from: number) => {
            const cell = cells[from];
            if (!cell.links.length || pulses.length > 70) return;
            cell.glow = 1;
            const link = cell.links[Math.floor(Math.random() * cell.links.length)];
            pulses.push({ link, from, t: 0, speed: 0.7 + Math.random() * 0.7 });
        };

        const draw = (dt: number) => {
            time += dt;
            const ease = 1 - Math.exp(-dt * 2.5);
            view.x += ((pointer.on ? pointer.x / width - 0.5 : 0) - view.x) * ease;
            view.y += ((pointer.on ? pointer.y / height - 0.5 : 0) - view.y) * ease;

            const yaw = Math.sin(time * 0.11) * 0.3 + view.x * 0.7;
            const pitch = Math.sin(time * 0.08) * 0.08 - view.y * 0.45;
            const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
            const focal = Math.max(width / 4.4, height / 2.4) * CAMERA;
            const box = canvas.getBoundingClientRect();
            const nowMs = performance.now();
            const rippling = !reduced && nowMs - ripple.at < 5100;
            const project = (v: V): Seen => {
                const x = v.x * cy + v.z * sy;
                const depth = v.z * cy - v.x * sy;
                const y = v.y * cp - depth * sp;
                const z = v.y * sp + depth * cp;
                const scale = CAMERA / Math.max(CAMERA + z, 0.6);
                const flatX = width / 2 + x * scale * (focal / CAMERA);
                const flatY = height / 2 + y * scale * (focal / CAMERA);
                if (!rippling) return { x: flatX, y: flatY, scale };
                const w = sway(box.left + flatX, box.top + flatY, nowMs);   // the water carries them along
                return { x: flatX + w.dx, y: flatY + w.dy, scale: scale * (1 + w.lift * 0.07) };
            };
            // near things are brighter
            const light = (scale: number) => Math.max(0.08, Math.min(1, (scale - 0.62) * 1.5));

            ctx.clearRect(0, 0, width, height);
            const seen = cells.map(project);

            // Fibres of similar brightness share one path: far fewer draw calls than one each.
            const paths = new Map<string, { path: Path2D; width: number }>();
            const batch = (colour: string, alpha: number, thickness: number) => {
                const level = Math.max(1, Math.round(alpha * 14));
                const key = `rgba(${colour},${level / 14})`;
                let entry = paths.get(key);
                if (!entry) paths.set(key, entry = { path: new Path2D(), width: thickness });
                return entry.path;
            };

            // synapses, as gently bent fibres
            const bends = links.map(({ a, b, bend }) => project({
                x: (cells[a].x + cells[b].x) / 2 + bend.x,
                y: (cells[a].y + cells[b].y) / 2 + bend.y,
                z: (cells[a].z + cells[b].z) / 2 + bend.z,
            }));
            links.forEach(({ a, b }, i) => {
                const depth = light((seen[a].scale + seen[b].scale) / 2);
                const lit = Math.max(cells[a].glow, cells[b].glow);
                const path = batch(COOL_RGB, depth * (0.36 + lit * 0.4), bends[i].scale * 1.1);
                path.moveTo(seen[a].x, seen[a].y);
                path.quadraticCurveTo(bends[i].x, bends[i].y, seen[b].x, seen[b].y);
            });

            // little hairs around each cell
            cells.forEach((cell, i) => {
                const at = seen[i];
                const path = batch(cell.warm ? WARM_RGB : COOL_RGB, light(at.scale) * 0.45, at.scale * 0.9);
                for (const hair of cell.hairs) {
                    const end = project({ x: cell.x + hair.x, y: cell.y + hair.y, z: cell.z + hair.z });
                    path.moveTo(at.x, at.y);
                    path.quadraticCurveTo((at.x + end.x) / 2 + hair.y * 14, (at.y + end.y) / 2 - hair.x * 14, end.x, end.y);
                }
            });
            paths.forEach(({ path, width: thickness }, colour) => {
                ctx.strokeStyle = colour;
                ctx.lineWidth = thickness;
                ctx.stroke(path);
            });

            // glowing cell bodies
            cells.forEach((cell, i) => {
                const at = seen[i];
                const size = (cell.size * 18 + cell.glow * 28) * at.scale * at.scale;
                ctx.globalAlpha = Math.min(1, light(at.scale) + cell.glow * 0.5);
                ctx.drawImage(cell.warm ? warm : cool, at.x - size / 2, at.y - size / 2, size, size);
                cell.glow = Math.max(0, cell.glow - dt * 1.4);
            });
            ctx.globalAlpha = 1;

            // signals running along the fibres
            pulses = pulses.filter((pulse) => {
                pulse.t += dt * pulse.speed;
                const { a, b } = links[pulse.link];
                const to = pulse.from === a ? b : a;
                if (pulse.t >= 1) {
                    cells[to].glow = 1;
                    if (Math.random() < 0.72) fire(to);
                    return false;
                }
                const s = seen[pulse.from], e = seen[to], c = bends[pulse.link];
                const along = (t: number) => ({
                    x: (1 - t) * (1 - t) * s.x + 2 * (1 - t) * t * c.x + t * t * e.x,
                    y: (1 - t) * (1 - t) * s.y + 2 * (1 - t) * t * c.y + t * t * e.y,
                });
                const head = along(pulse.t);
                const tail = along(Math.max(0, pulse.t - 0.22));
                ctx.strokeStyle = `rgba(14,165,233,${light(c.scale)})`;
                ctx.lineWidth = 1.8 * c.scale;
                ctx.beginPath();
                ctx.moveTo(tail.x, tail.y);
                ctx.lineTo(head.x, head.y);
                ctx.stroke();
                const size = 14 * c.scale * c.scale;
                ctx.drawImage(cool, head.x - size / 2, head.y - size / 2, size, size);
                return true;
            });

            // new signals keep arriving; the cells under the pointer answer it
            wait -= dt;
            if (wait <= 0 && cells.length) {
                wait = 0.18;
                fire(Math.floor(Math.random() * cells.length));
                if (pointer.on) {
                    const near = seen.findIndex((p, i) => cells[i].glow < 0.2 && Math.hypot(p.x - pointer.x, p.y - pointer.y) < 110);
                    if (near >= 0) fire(near);
                }
            }
        };

        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (!visible) { last = now; return; }
            // The cloud drifts slowly, so 30 pictures a second are plenty and leave room for the robot.
            if (last && now - last < 30) return;
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
            last = now;
            draw(dt);
        };

        const size = new ResizeObserver(() => {
            const scale = 1; // a soft background: extra pixels would cost speed for nothing
            const fresh = Math.abs(canvas.clientWidth - width) > 1;
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            if (fresh) {
                ({ cells, links } = grow(width < 768 ? 90 : 190));
                pulses = [];
            }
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
    }, [reduced, logo]);

    return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
