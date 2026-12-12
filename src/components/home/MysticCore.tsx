import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

// The banner's 3D model: a crystal inside a breathing shell of light, with three orbiting
// rings and drifting dust. It is real 3D drawn with plain WebGL: it spins by itself, turns
// with the pointer, its particles part around the cursor, and a click sends out a ripple.

const VERTEX = `
attribute vec4 spot;   // position and kind: 0 shell, 1 ring, 2 dust, 3 crystal, 4 greeting
attribute vec2 extra;  // random seed and ring number (for the greeting: the line, and how far along it)
uniform float time, near, burst, pixel, lift;
uniform vec2 turn, mouse, click, shape, lean;
varying vec3 tint;
varying float alpha;

// the site's own colours: cyan #0EA5E9, blue #2563EB, deep blue #1D4ED8 and orange #F97316
const vec3 CYAN = vec3(0.055, 0.647, 0.914);
const vec3 BLUE = vec3(0.145, 0.388, 0.922);
const vec3 VIOLET = vec3(0.290, 0.180, 0.800);
const vec3 ORANGE = vec3(0.976, 0.451, 0.086);
// the logo's pink and purple, and the navy of the words
const vec3 NAVY = vec3(0.059, 0.067, 0.220);
const vec3 PINK = vec3(0.925, 0.282, 0.600);
const vec3 PURPLE = vec3(0.450, 0.130, 0.860);

mat3 spinY(float a) { return mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)); }
mat3 spinX(float a) { return mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a)); }
mat3 spinZ(float a) { return mat3(cos(a), sin(a), 0.0, -sin(a), cos(a), 0.0, 0.0, 0.0, 1.0); }

void main() {
    float kind = spot.w;
    float seed = extra.x;
    vec3 p = spot.xyz;
    float size = 2.0;

    if (kind < 0.5) {                       // shell: waves roll across it
        float wave = sin(p.x * 3.1 + time * 0.9) * sin(p.y * 3.6 - time * 0.7) * sin(p.z * 2.8 + time * 0.8);
        p *= 1.0 + 0.2 * wave + 0.025 * sin(time * 1.3 + seed * 6.28);
        float band = exp(-pow((p.y - 1.1 * sin(time * 0.55)) * 7.0, 2.0));
        // mostly violet, with blue gathering low on the left and orange on the right
        tint = mix(PURPLE, VIOLET, smoothstep(-0.6, 0.6, p.y + wave * 0.3));
        tint = mix(tint, CYAN, smoothstep(-0.2, -0.9, p.x + p.y * 0.6) * 0.8);
        tint = mix(tint, ORANGE, smoothstep(0.25, 0.95, p.x - p.y * 0.35) * 0.9);
        if (seed > 0.97) tint = ORANGE;
        else if (seed > 0.9) tint = PINK;
        alpha = 0.85 + 0.5 * band + 0.6 * max(wave, 0.0);
        size = 3.0 + 2.6 * band + 1.6 * max(wave, 0.0) + step(0.975, seed) * 3.0;
    } else if (kind < 1.5) {                // rings: particles streaming round tilted circles
        float n = extra.y;
        float angle = spot.x + time * (n < 0.5 ? 0.32 : n < 1.5 ? -0.24 : n < 2.5 ? 0.18 : n < 3.5 ? 0.1 : -0.08);
        float radius = (n < 2.5 ? 1.36 + n * 0.2 : 2.9 + (n - 3.0) * 1.1) + spot.y;
        p = vec3(cos(angle) * radius, spot.z, sin(angle) * radius);
        if (n > 2.5) p = vec3(p.x * 1.55, p.y, p.z * 0.3);   // the two wide rings sweep out to the sides
        p = (n < 0.5 ? spinZ(0.42) * spinX(0.16) : n < 1.5 ? spinZ(-0.55) * spinX(-0.28) : n < 2.5 ? spinZ(1.25) * spinX(0.5) : n < 3.5 ? spinZ(0.16) * spinX(0.32) : spinZ(-0.2) * spinX(-0.26)) * p;
        float comet = pow(fract(angle / 6.28318 * 2.0), 7.0);
        tint = n < 0.5 ? ORANGE : n < 1.5 ? PURPLE : n < 2.5 ? CYAN : n < 3.5 ? PINK : BLUE;
        alpha = 0.55 + 0.6 * comet;
        size = n > 2.5 ? 1.6 + 2.2 * comet : 2.6 + 4.0 * comet + step(0.985, seed) * 4.0;
    } else if (kind < 2.5) {                // dust
        p.y += 0.12 * sin(time * 0.4 + seed * 20.0);
        tint = mix(CYAN, PURPLE, seed * 0.8);
        alpha = 0.3 + 0.45 * pow(0.5 + 0.5 * sin(time * 1.6 + seed * 40.0), 4.0);
        size = 1.8 + seed * 2.2;
    } else if (kind > 3.5) {                // greeting: dust that gathers into the words
        float line = floor(extra.y);
        float along = extra.y - line;
        float gather = clamp((time - 0.4 - seed * 1.3) / 1.7, 0.0, 1.0);
        gather = gather * gather * (3.0 - 2.0 * gather);
        vec3 from = vec3(sin(seed * 91.0), cos(seed * 57.0), sin(seed * 33.0)) * 2.6;
        p = mix(from, p, gather);
        p.z += 0.05 * sin(time * 1.3 + p.x * 3.0 + seed * 6.0) * gather;
        p.y += 0.012 * sin(time * 1.1 + seed * 30.0) * gather;
        tint = along > 0.5 && line > 0.5 ? ORANGE : NAVY;   // the last word is the orange one
        alpha = 1.5 * smoothstep(0.0, 0.25, gather);
        size = line < 0.5 ? 1.8 : 2.2;
    } else {                                // crystal, turning against the shell
        p = spinY(-time * 0.55) * spinX(time * 0.37) * p * (1.0 + 0.07 * sin(time * 1.7));
        tint = mix(CYAN, VIOLET, 0.5 + 0.5 * sin(time * 0.8 + p.y * 3.0));
        alpha = 1.0;
        size = 16.0;
    }

    // the whole model turns with the pointer; far dust turns less, which adds depth
    float follow = kind > 1.5 && kind < 2.5 ? 0.3 : 1.0;
    if (kind > 3.5) p = spinX(lean.y * 0.22) * spinY(lean.x * 0.3 + 0.05 * sin(time * 0.5)) * p;   // the words only lean, so they stay readable
    else p = spinX(turn.y * follow) * spinY(turn.x * follow) * p;

    if (kind < 3.5) p.y -= lift;   // with a greeting, the model sits lower so the words have the top of the scene
    float depth = 4.4 / (4.4 - p.z);
    vec2 screen = p.xy * depth * 0.52;

    // particles part around the cursor, and a click ripples outwards
    vec2 away = screen - mouse;
    float push = exp(-dot(away, away) / 0.025) * near;
    // a tap sends a ring across the water: the same ring the rest of the banner follows
    float off = length(screen - click) - burst * 1.2;
    float ripple = exp(-off * off * 0.4) * cos(off * 5.0) * exp(-burst * 0.6) / (1.0 + length(screen - click) * 0.32) * step(burst, 5.0);
    if (kind < 2.5 || kind > 3.5) screen += normalize(away + 0.0001) * push * 0.11;
    screen += normalize(screen - click + 0.0001) * ripple * 0.042;
    float bright = (kind < 3.5 ? 1.3 : 1.0);
    alpha = (alpha * bright + push * 0.6 + max(ripple, 0.0) * 0.6) * (kind > 3.5 ? 1.0 : mix(0.4, 1.0, smoothstep(-1.2, 1.2, p.z)));

    gl_Position = vec4(screen / shape, 0.0, 1.0);
    gl_PointSize = (size * (kind < 3.5 ? 1.12 : 1.0) + push * 2.5 + max(ripple, 0.0) * 2.0) * depth * pixel;
}`;

const FRAGMENT = `
precision mediump float;
uniform float solid;   // 0 for round glowing points, otherwise the strength of lines and faces
varying vec3 tint;
varying float alpha;
void main() {
    float a = alpha;
    vec3 colour = tint;
    if (solid > 0.0) {
        a *= solid;
    } else {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        a *= smoothstep(1.0, 0.25, d);
    }
    gl_FragColor = vec4(colour * a, a);
}`;

const spread = (n: number) => (Math.random() - 0.5) * n;

// The greeting as particles: each line is drawn on a hidden canvas and sampled, so the dots
// follow the letters of the site's display font. Lines are centred near the top of the scene.
function greeting(lines: string[], width: number[], top: number) {
    const family = getComputedStyle(document.body).getPropertyValue('--font-head').trim() || 'sans-serif';
    const out: number[] = [];
    let baseline = top;
    let previous = 0;   // the em height of the line above
    lines.forEach((text, line) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        const px = 220;
        const font = `${line ? 800 : 300} ${px}px ${family}`;
        ctx.font = font;
        const wide = Math.ceil(ctx.measureText(text).width) + 40;
        // the last word of the last line is the accent: everything from here on
        const accent = line === lines.length - 1 && text.includes(' ') ? ctx.measureText(text.slice(0, text.lastIndexOf(' ') + 1)).width : Infinity;
        canvas.width = wide;
        canvas.height = Math.round(px * 1.5);
        ctx.font = font;
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#000';
        ctx.fillText(text, 20, px * 1.1);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const unit = width[line] / (wide - 40);   // scene units per canvas pixel
        const em = unit * px;
        baseline -= previous * 0.3 + em * 0.74 + (line ? em * 0.04 : 0);
        previous = em;
        const step = 3;
        for (let cy = 0; cy < canvas.height; cy += step) {
            for (let cx = 0; cx < canvas.width; cx += step) {
                if (pixels[(cy * canvas.width + cx) * 4 + 3] < 128) continue;
                const mark = cx - 20 >= accent ? 0.75 : 0.25;
                out.push((cx - wide / 2) * unit + spread(unit * step * 0.2), baseline + (px * 1.1 - cy) * unit + spread(unit * step * 0.2), spread(0.05), 4, Math.random(), line + mark);
            }
        }
    });
    return new Float32Array(out);
}

// All the particles, followed by the crystal's corners, edges and faces, in one list.
function build(density: number) {
    const data: number[] = [];
    const add = (x: number, y: number, z: number, kind: number, seed: number, ring = 0) => data.push(x, y, z, kind, seed, ring);

    const shell = Math.round(5200 * density);
    for (let i = 0; i < shell; i++) {       // evenly spread over a sphere
        const y = 1 - (2 * (i + 0.5)) / shell;
        const r = Math.sqrt(1 - y * y);
        const a = i * Math.PI * (3 - Math.sqrt(5));
        add(Math.cos(a) * r, y, Math.sin(a) * r, 0, Math.random());
    }
    for (let ring = 0; ring < 5; ring++) {
        const wide = ring > 2;
        for (let i = 0; i < (wide ? 2200 : 1100) * density; i++) add(Math.random() * Math.PI * 2, spread(wide ? 0.12 : 0.06) * Math.random(), spread(wide ? 0.06 : 0.035), 1, Math.random(), ring);
    }
    // dust fills the whole width of the banner, not just the middle
    for (let i = 0; i < 1000 * density; i++) add(spread(10.4), spread(4.4), spread(3), 2, Math.random());
    const points = data.length / 6;

    // an icosahedron: 12 corners, 20 faces, 30 edges
    const g = (1 + Math.sqrt(5)) / 2;
    const k = 0.5 / Math.hypot(1, g);
    const corners = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]]
        .map(([x, y, z]) => [x * k, y * k, z * k]);
    const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const put = (i: number, scale = 1) => add(corners[i][0] * scale, corners[i][1] * scale, corners[i][2] * scale, 3, 0);

    corners.forEach((_, i) => put(i));
    const edges = new Set<string>();
    faces.forEach(([a, b, c]) => [[a, b], [b, c], [c, a]].forEach(([m, n]) => edges.add(m < n ? `${m}-${n}` : `${n}-${m}`)));
    const pairs = [...edges].map((e) => e.split('-').map(Number));
    pairs.forEach(([a, b]) => { put(a); put(b); });
    pairs.forEach(([a, b]) => { put(a, 0.55); put(b, 0.55); });   // a smaller cage inside
    faces.forEach((face) => face.forEach((i) => put(i)));

    return {
        data: new Float32Array(data),
        points,
        corners: { from: points, count: 12 },
        lines: { from: points + 12, count: pairs.length * 4 },
        faces: { from: points + 12 + pairs.length * 4, count: faces.length * 3 },
    };
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

export default function MysticCore({ words }: { words?: string[] }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const canvas = ref.current;
        const gl = canvas?.getContext('webgl', { antialias: true });
        if (!canvas || !gl) return; // the soft glow behind stays

        const program = gl.createProgram();
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
            gl.deleteShader(shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);

        const model = build(window.innerWidth < 768 ? 0.55 : 1);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, model.data, gl.STATIC_DRAW);
        const aim = (from: WebGLBuffer | null) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, from);
            ([['spot', 4, 0], ['extra', 2, 16]] as const).forEach(([name, count, offset]) => {
                const at = gl.getAttribLocation(program, name);
                gl.enableVertexAttribArray(at);
                gl.vertexAttribPointer(at, count, gl.FLOAT, false, 24, offset);
            });
        };
        aim(buffer);

        // the greeting waits for the display font, then gets a buffer of its own
        let words_: { buffer: WebGLBuffer | null; count: number } | null = null;
        let gone = false;
        if (words?.length) {
            void Promise.all([document.fonts.load('300 100px Sora'), document.fonts.load('800 100px Sora')]).then(() => {
                if (gone) return;
                const data = greeting(words, [1.75, 3.0], 1.8);
                const own = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, own);
                gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
                words_ = { buffer: own, count: data.length / 6 };
                aim(buffer);
                if (reduced) draw(10);
            });
        }
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); // ordinary blending: the page behind is pale

        const u = Object.fromEntries(['time', 'near', 'burst', 'pixel', 'turn', 'mouse', 'click', 'shape', 'solid', 'lean', 'lift']
            .map((name) => [name, gl.getUniformLocation(program, name)]));

        const pointer = { x: 0, y: 0, at: -Infinity };
        const state = { x: 0, y: 0, near: 0, time: 0, clickedAt: -10, click: [0, 0] };
        let frame = 0;
        let last = 0;
        let visible = true;

        // canvas position -> the model's own screen coordinates
        const locate = (clientX: number, clientY: number) => {
            const box = canvas.getBoundingClientRect();
            const short = Math.min(box.width, box.height) || 1;
            return [(clientX - box.left - box.width / 2) / (short / 2), -(clientY - box.top - box.height / 2) / (short / 2)];
        };

        const draw = (dt: number) => {
            state.time += dt;
            const active = performance.now() - pointer.at < 4000;
            const ease = 1 - Math.exp(-dt * 3);
            const toX = active ? clamp((pointer.x / window.innerWidth - 0.5) * 2) : 0;
            const toY = active ? clamp((pointer.y / window.innerHeight - 0.5) * 2) : 0;
            state.x += (toX - state.x) * ease;
            state.y += (toY - state.y) * ease;
            const [mx, my] = locate(pointer.x, pointer.y);
            state.near += ((active ? 1 : 0) - state.near) * ease;

            const width = canvas.width;
            const height = canvas.height;
            const short = Math.min(width, height);
            gl.viewport(0, 0, width, height);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(u.time, state.time);
            gl.uniform1f(u.near, state.near);
            gl.uniform1f(u.burst, state.time - state.clickedAt);
            gl.uniform1f(u.pixel, short / 640);
            gl.uniform1f(u.lift, words?.length ? 0.3 : 0);
            gl.uniform2f(u.lean, state.x, state.y);
            gl.uniform2f(u.turn, state.time * 0.16 + state.x * 1.1, 0.28 + state.y * 0.75);
            gl.uniform2f(u.mouse, mx, my);
            gl.uniform2f(u.click, state.click[0], state.click[1]);
            gl.uniform2f(u.shape, width / short, height / short);

            gl.uniform1f(u.solid, 0.1);
            gl.drawArrays(gl.TRIANGLES, model.faces.from, model.faces.count);
            gl.uniform1f(u.solid, 1);
            gl.drawArrays(gl.LINES, model.lines.from, model.lines.count);
            gl.uniform1f(u.solid, 0);
            gl.drawArrays(gl.POINTS, model.corners.from, model.corners.count);
            gl.drawArrays(gl.POINTS, 0, model.points);
            if (words_) {
                aim(words_.buffer);
                gl.drawArrays(gl.POINTS, 0, words_.count);
                aim(buffer);
            }
        };

        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            if (!visible) { last = now; return; }
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
            last = now;
            draw(dt);
        };

        const size = new ResizeObserver(() => {
            const scale = Math.min(window.devicePixelRatio, 1.5);
            canvas.width = Math.round(canvas.clientWidth * scale);
            canvas.height = Math.round(canvas.clientHeight * scale);
            if (reduced) draw(10);
        });
        size.observe(canvas);
        const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        seen.observe(canvas);

        const move = (event: PointerEvent) => {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            pointer.at = performance.now();
        };
        const press = (event: PointerEvent) => {
            move(event);
            state.clickedAt = state.time;
            state.click = locate(event.clientX, event.clientY);
        };
        const leave = () => { pointer.at = -Infinity; };
        if (!reduced) {
            window.addEventListener('pointermove', move, { passive: true });
            window.addEventListener('pointerdown', press, { passive: true });
            document.documentElement.addEventListener('pointerleave', leave);
            frame = requestAnimationFrame(loop);
        }

        return () => {
            gone = true;
            cancelAnimationFrame(frame);
            size.disconnect();
            seen.disconnect();
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', press);
            document.documentElement.removeEventListener('pointerleave', leave);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        };
    }, [reduced, words]);

    return (
        <div className="relative h-full w-full">
            {/* the glow the model sits in */}
            <div className="absolute left-1/2 top-1/2 aspect-square h-[82%] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(14,165,233,0.22),rgba(37,99,235,0.13)_40%,rgba(249,115,22,0.07)_70%,transparent)]" />
            <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        </div>
    );
}
