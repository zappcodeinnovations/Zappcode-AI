// The picture of the opening film, in plain WebGL: a handful of draw calls, no library and no video.
// Lengths are in logo heights, measured from the middle of the logo. Times are in seconds.

const GATHER = 1.65;       // the light leaves the network for the logo
const SOLID = 2.6;        // the logo itself appears
const WORDS = 3.05;
const LEAVE = 5.2;         // the camera starts towards the visor
const LEAVE_LASTS = 1.35;
const AGENTS = 9;
const STEPS = 36;          // straight pieces in one curved line

// where the robot's black visor sits in intro-mark.webp (400 x 314)
const VISOR = { x: -36 / 314, y: -14 / 314, w: 71 / 314, h: 35.5 / 314 };
const MARK_ASPECT = 400 / 314;

// every vertex shader shares the camera: `place` turns a point of the scene into a spot on screen
const CAMERA = `
precision highp float;
uniform vec2 view;     // half the screen, in css pixels
uniform vec2 centre;   // where the focus point is on screen, from the middle, y up
uniform vec2 focus;    // the point of the scene the camera pushes towards
uniform float unit, zoom, sway, tilt, time;
vec3 turn(vec3 p, float a) { return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a)); }
vec3 bend(vec3 a, vec3 b, vec3 c, float u) { return mix(mix(a, b, u), mix(b, c, u), u); }
vec4 place(vec3 p, out float depth) {
    depth = 6.0 / max(6.0 - p.z, 0.5);
    return vec4((centre + (p.xy * depth - focus) * unit * zoom) / view, 0.0, 1.0);
}`;

const SCREEN = `
attribute vec2 corner;
varying vec2 spot;
void main() { spot = corner; gl_Position = vec4(corner, 0.0, 1.0); }`;

// the room: near-black navy with one soft light in it, and the spark everything starts from
const ROOM = `
precision highp float;
varying vec2 spot;
uniform vec2 view, core;
uniform float unit, ambient, spark, streak, halo, time;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
    vec2 p = (spot * view - core) / unit;
    float far = length(p * vec2(0.62, 1.0));
    vec3 colour = vec3(0.0145, 0.0185, 0.045);
    colour += vec3(0.022, 0.032, 0.095) * exp(-far * far * 0.42) * ambient;
    // the logo's own pink and blue, barely there, either side of it
    vec2 warm = p - vec2(-0.75, 0.35), cool = p - vec2(0.8, -0.35);
    colour += (vec3(0.10, 0.018, 0.07) * exp(-dot(warm, warm) * 0.9) + vec3(0.01, 0.045, 0.12) * exp(-dot(cool, cool) * 0.8)) * halo;
    float d = length(p);
    colour += vec3(0.72, 0.84, 1.0) * (exp(-d * d * 2600.0) * 1.3 + 0.0035 / (d + 0.02) * exp(-d * 3.2)) * spark;
    colour += vec3(0.42, 0.62, 1.0) * exp(-abs(p.y) * 190.0) * exp(-p.x * p.x * 0.9) * streak;
    colour *= 1.0 - 0.38 * smoothstep(0.5, 1.5, length(spot));
    colour += (grain(gl_FragCoord.xy) - 0.5) / 255.0;   // keeps the dark gradients from banding
    gl_FragColor = vec4(colour, 1.0);
}`;

const LINE_VERTEX = `${CAMERA}
attribute vec3 a, b, c;
attribute vec3 info;   // how far along the line, when the line starts growing, a random number
uniform float grow, fade;
varying float glow;
void main() {
    float u = info.x;
    float depth;
    vec3 p = turn(bend(a, b, c, u), sway);
    gl_Position = place(p, depth);
    float front = grow - info.y - u * 0.5;
    float pulse = pow(1.0 - fract(u - time * 0.55 - info.z), 14.0);
    glow = smoothstep(0.0, 0.09, front) * (0.3 + 0.75 * pulse + 0.6 * exp(-front * 9.0)) * fade;
    glow *= clamp(1.0 - abs(p.z) * 0.32, 0.15, 1.0);
}`;
const LINE_FRAGMENT = `
precision mediump float;
varying float glow;
void main() { gl_FragColor = vec4(vec3(0.46, 0.66, 1.0) * glow, 0.0); }`;

// Particles run along the lines, then fly to their own pixel of the logo and take its colour.
const DOT_VERTEX = `${CAMERA}
attribute vec3 a, b, c;
attribute vec4 info;   // place on the line, when the line starts growing, a random number, kind: 0 runner, 1 dust, 2 node
attribute vec2 goal;
attribute vec3 hue;
uniform float grow, gather, solid, dust, pixel;
varying vec4 ink;
varying float soft;
void main() {
    float seed = info.z, kind = info.w;
    float u = kind < 0.5 ? fract(info.x + time * (0.05 + 0.08 * seed)) : info.x;
    vec3 p = bend(a, b, c, u);
    vec3 loose = vec3(sin(seed * 91.7), cos(seed * 57.3), sin(seed * 33.1));
    if (kind < 0.5) p += loose * (0.004 + 0.02 * seed * seed * seed);
    if (kind > 0.5 && kind < 1.5) p += loose * 0.05 * sin(time * 0.5 + seed * 20.0);
    p = turn(p, sway);

    float born = smoothstep(0.0, 0.12, grow - info.y - u * 0.5);
    vec3 cool = mix(vec3(0.42, 0.62, 1.0), vec3(0.9, 0.95, 1.0), seed);
    float size, alpha, cover = 0.0;
    vec3 colour = cool;

    if (kind < 0.5) {
        // the logo fills from left to right
        float g = clamp((gather * 1.9 - (goal.x + 0.64) * 0.42 - seed * 0.36), 0.0, 1.0);
        g = g * g * g * (g * (g * 6.0 - 15.0) + 10.0);
        vec3 end = turn(vec3(goal, 0.0), tilt);
        float arc = sin(g * 3.14159);
        p = mix(p, end, g);
        p += vec3(-end.y, end.x, 0.9) * arc * (0.25 + 0.4 * seed);
        colour = mix(cool, hue, smoothstep(0.35, 0.9, g));
        size = mix(0.8 + 1.1 * seed * seed * seed, 1.9, g);
        alpha = mix(0.3 * born, 0.9, g);
        alpha *= 1.0 - smoothstep(0.0, 0.3, solid * 1.75 - (goal.x + 0.64) * 0.9 - 0.14);   // handed over to the real logo
        cover = g * alpha;
    } else if (kind < 1.5) {
        size = 0.9 + seed * 1.3;
        alpha = (0.14 + 0.3 * pow(0.5 + 0.5 * sin(time * 1.1 + seed * 40.0), 3.0)) * dust;
    } else {
        float g = smoothstep(0.0, 0.45, gather);
        size = mix(2.4, 7.0, info.x);
        alpha = born * (1.0 - g) * (0.75 + 0.25 * sin(time * 3.0 + seed * 30.0));
    }

    float depth;
    gl_Position = place(p, depth);
    // out of focus away from the middle: larger, softer and fainter
    float blur = abs(p.z) * (kind > 0.5 && kind < 1.5 ? 2.6 : 1.5);
    gl_PointSize = (size * depth + blur) * pixel + 1.0;
    float spread = size / (size + blur);
    alpha *= mix(0.25, 1.0, spread * spread);
    soft = clamp(blur * 0.3, 0.15, 0.9);
    ink = vec4(colour * alpha, cover);
}`;
const DOT_FRAGMENT = `
precision mediump float;
varying vec4 ink;
varying float soft;
void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = ink * smoothstep(1.0, 1.0 - max(soft, 0.35), d);
}`;

// The original artwork. Only light is added on top: an edge as it appears, one sheen, and the eyes waking.
const MARK_VERTEX = `${CAMERA}
attribute vec2 corner;
varying vec2 uv, at;
void main() {
    float depth;
    at = corner * 0.5 * vec2(${MARK_ASPECT.toFixed(5)}, 1.0);
    uv = vec2(corner.x, -corner.y) * 0.5 + 0.5;
    gl_Position = place(turn(vec3(at, 0.0), tilt), depth);
}`;
const MARK_FRAGMENT = `
precision highp float;
varying vec2 uv, at;
uniform sampler2D art;
uniform float solid, sheen, eyes, shade;
void main() {
    vec4 logo = texture2D(art, uv);
    float across = at.x + 0.64 + at.y * 0.18;
    float front = solid * 1.75 - across * 0.9;
    float seen = smoothstep(0.0, 0.3, front);
    float edge = seen * (1.0 - smoothstep(0.12, 0.6, front));
    float band = exp(-pow((across - sheen) * 7.5, 2.0));
    vec3 colour = logo.rgb + logo.a * (vec3(1.0, 0.97, 0.95) * band * 0.34 + vec3(0.8, 0.9, 1.0) * edge * 0.3);
    vec2 v = (at - vec2(${VISOR.x.toFixed(5)}, ${VISOR.y.toFixed(5)})) / vec2(${VISOR.w.toFixed(5)}, ${VISOR.h.toFixed(5)});
    float visor = smoothstep(1.0, 0.8, max(abs(v.x), abs(v.y)));
    colour += logo.rgb * visor * eyes * 0.7;
    vec2 l = (v - vec2(-0.48, 0.0)) * vec2(1.0, 0.5), r = (v - vec2(0.48, 0.0)) * vec2(1.0, 0.5);
    colour += visor * eyes * logo.a * (vec3(0.34, 0.14, 0.0) * exp(-dot(l, l) * 22.0) + vec3(0.0, 0.15, 0.34) * exp(-dot(r, r) * 22.0));
    gl_FragColor = vec4(colour, logo.a) * seen * shade;
}`;

// The visor as a window: pass one lights its rim, pass two cuts the picture away inside it.
const WINDOW = `
precision highp float;
varying vec2 spot;
uniform vec2 view, core, pane;   // pane: half its width and height, in css pixels
uniform float cut, strength;
void main() {
    vec2 p = spot * view - core;
    float r = min(pane.x, pane.y);
    float d = length(max(abs(p) - (pane - r), 0.0)) - r;
    if (cut > 0.5) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, smoothstep(0.75, -0.75, d) * strength);
    } else {
        float along = clamp(p.x / pane.x * 0.5 + 0.5, 0.0, 1.0);
        vec3 tint = mix(vec3(1.0, 0.5, 0.05), vec3(0.96, 0.12, 0.55), smoothstep(0.0, 0.35, along));
        tint = mix(tint, vec3(0.5, 0.1, 1.0), smoothstep(0.35, 0.65, along));
        tint = mix(tint, vec3(0.07, 0.7, 0.95), smoothstep(0.65, 1.0, along));
        float glow = exp(-max(d, 0.0) / 5.0) * 0.8 + exp(-max(d, 0.0) / 46.0) * 0.28;
        gl_FragColor = vec4(tint * glow * strength, 0.0);
    }
}`;

const span = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const smooth = (x: number) => x * x * (3 - 2 * x);
const out = (x: number) => 1 - (1 - x) ** 4;
const inOut = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (2 - 2 * x) ** 4 / 2);

type Point = [number, number, number];
interface Line { a: Point; b: Point; c: Point; start: number; seed: number }

// Nine nodes around the core, each joined to it and to the next one, with fine lines running on
// outwards past the edge of the screen. Fixed numbers, so the composition is the same every time.
function network(wide: number, high: number) {
    const noise = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    const middle = (p: Point, q: Point, lift: number): Point => [
        (p[0] + q[0]) / 2 - (q[1] - p[1]) * lift, (p[1] + q[1]) / 2 + (q[0] - p[0]) * lift, (p[2] + q[2]) / 2 + lift,
    ];
    const core: Point = [0, 0, 0];
    const lines: Line[] = [];
    const nodes: { at: Point; start: number; big: boolean }[] = [];
    const ring = Array.from({ length: AGENTS }, (_, i): Point => {
        const angle = (i / AGENTS) * Math.PI * 2 + 0.35;
        const reach = 0.4 + 0.2 * noise(i);
        return [Math.cos(angle) * wide * reach, Math.sin(angle) * high * (reach + 0.06), (noise(i + 20) - 0.5) * 2.2];
    });
    const add = (a: Point, c: Point, lift: number, start: number) => lines.push({ a, b: middle(a, c, lift), c, start, seed: noise(lines.length + 60) });
    ring.forEach((node, i) => {
        const start = noise(i + 40) * 0.12;
        add(core, node, i % 2 ? 0.22 : -0.22, start);
        nodes.push({ at: node, start: start + 0.5, big: true });
        add(node, ring[(i + 1) % AGENTS], 0.16, start + 0.5);
        for (let k = 0; k < 3; k++) {
            const n = i * 3 + k;
            const angle = Math.atan2(node[1] / high, node[0] / wide) + (k - 1) * 0.2 + (noise(n + 80) - 0.5) * 0.08;
            const reach = 1.05 + 0.4 * noise(n + 120);
            const tip: Point = [Math.cos(angle) * wide * reach, Math.sin(angle) * high * reach, noise(n + 160) * 1.8 - 0.2];
            add(node, tip, (k - 1) * 0.14, start + 0.5);
            nodes.push({ at: tip, start: start + 1, big: false });
        }
    });
    return { lines, nodes };
}

// Random spots on the logo with their colours, for the particles to fly to.
function sample(image: HTMLImageElement, count: number) {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0);
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const spots: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 200 && Math.max(data[i], data[i + 1], data[i + 2]) > 60) spots.push(i); // not the black visor
    }
    if (!spots.length) return null;
    const goals = new Float32Array(count * 5);
    for (let n = 0; n < count; n++) {
        const i = spots[Math.floor(Math.random() * spots.length)];
        const pixel = i / 4;
        goals.set([
            (((pixel % width) + 0.5) / width - 0.5) * MARK_ASPECT, 0.5 - (Math.floor(pixel / width) + 0.5) / height,
            data[i] / 255, data[i + 1] / 255, data[i + 2] / 255,
        ], n * 5);
    }
    return goals;
}

interface Cues {
    /** how far below the middle of the screen the words start, in pixels */
    layout: (below: number) => void;
    words: () => void;
    leave: () => void;
    reveal: () => void;
    done: () => void;
}

/** Starts the film on the canvas. Returns null when it cannot be drawn. */
export function playOpening(canvas: HTMLCanvasElement, source: string, cues: Cues) {
    const context = canvas.getContext('webgl', { alpha: true, antialias: true, depth: false, powerPreference: 'high-performance' });
    if (!context || context.isContextLost()) return null;
    const gl = context;

    // The graphics driver compiles these in the background. Asking for anything about a program before it
    // is finished would freeze the page, so the film holds its first frame until all of them are (`compiled`).
    const parallel = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
    const programs: WebGLProgram[] = [];
    const build = (vertex: string, fragment: string) => {
        const program = gl.createProgram();
        programs.push(program);
        for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
            const shader = gl.createShader(type);
            if (!shader) continue;
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        const places = new Map<string, WebGLUniformLocation | null>();
        return {
            program,
            set(values: Record<string, number | [number, number]>) {
                gl.useProgram(program);
                for (const [name, value] of Object.entries(values)) {
                    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
                    const where = places.get(name) ?? null;
                    if (typeof value === 'number') gl.uniform1f(where, value);
                    else gl.uniform2f(where, value[0], value[1]);
                }
            },
        };
    };
    const room = build(SCREEN, ROOM);
    const wire = build(LINE_VERTEX, LINE_FRAGMENT);
    const dots = build(DOT_VERTEX, DOT_FRAGMENT);
    const logo = build(MARK_VERTEX, MARK_FRAGMENT);
    const pane = build(SCREEN, WINDOW);
    const compiled = () => !parallel || programs.every((program) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));

    const upload = (data: Float32Array<ArrayBuffer>) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        return buffer;
    };
    const bind = (program: WebGLProgram, buffer: WebGLBuffer, parts: [string, number][]) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        const stride = parts.reduce((sum, [, size]) => sum + size, 0) * 4;
        let offset = 0;
        for (const [name, size] of parts) {
            const where = gl.getAttribLocation(program, name);
            if (where >= 0) {
                gl.enableVertexAttribArray(where);
                gl.vertexAttribPointer(where, size, gl.FLOAT, false, stride, offset);
            }
            offset += size * 4;
        }
    };

    // the stage
    let width = 1, height = 1, unit = 1, middle = 0, density = 1, sharpness = 1;
    const resize = () => {
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        unit = Math.min(height * 0.3, width * 0.44, 320);
        middle = Math.min(height * 0.115, unit * 0.5);
        density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (width * height))) * sharpness;
        canvas.width = Math.round(width * density);
        canvas.height = Math.round(height * density);
        gl.viewport(0, 0, canvas.width, canvas.height);
        cues.layout(unit * 0.5 - middle);
    };
    resize();

    // what is drawn
    const { lines, nodes } = network(width / 2 / unit, height / 2 / unit);
    const wires: number[] = [];
    for (const line of lines) {
        for (let i = 0; i < STEPS; i++) {
            for (const u of [i / STEPS, (i + 1) / STEPS]) wires.push(...line.a, ...line.b, ...line.c, u, line.start, line.seed);
        }
    }
    const runners = width < 768 ? 3600 : 7000;
    const specks = width < 768 ? 90 : 200;
    const points: number[] = [];
    for (let i = 0; i < runners; i++) {
        const line = lines[i % lines.length];
        points.push(...line.a, ...line.b, ...line.c, Math.random(), line.start, Math.random(), 0);
    }
    for (let i = 0; i < specks; i++) {
        const z = (Math.random() - 0.5) * 6;
        const at = [(Math.random() - 0.5) * (width / unit) * 1.3, (Math.random() - 0.5) * (height / unit) * 1.3, z];
        points.push(...at, ...at, ...at, 0, 0, Math.random(), 1);
    }
    for (const { at, start, big } of nodes) points.push(...at, ...at, ...at, big ? 1 : 0, start - (big ? 0.5 : 0), 0.5 + Math.random() * 0.5, 2);
    const total = points.length / 13;

    const square = upload(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const wireData = upload(new Float32Array(wires));
    const dotData = upload(new Float32Array(points));
    const goalData = upload(new Float32Array(total * 5));

    let ready = false;
    let stopped = false;
    const image = new Image();
    image.onload = () => {
        if (stopped) return;
        const goals = sample(image, runners);
        if (!goals) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, goalData);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, goals);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        for (const edge of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, edge, gl.CLAMP_TO_EDGE);
        for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
        ready = true;
    };
    image.src = source;

    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    // the clock. After a slow download the visitor has waited enough, so the film starts further in.
    let t = performance.now() > 5000 ? 1.1 : 0;
    let waited = 0;       // held back, waiting for the logo to download
    let leaving = -1;     // seconds since the camera set off for the visor
    let pace = 1;
    let last = 0, frame = 0, drawn = 0, slow = 0;
    let said = false, revealed = false, running = false;

    const leave = (speed: number) => {
        if (leaving >= 0) return;
        leaving = 0;
        pace = speed;
        cues.leave();
    };

    const draw = () => {
        const x = leaving < 0 ? 0 : Math.min(1, leaving / LEAVE_LASTS);
        const gather = span(t, GATHER, GATHER + 1.35);
        const solid = ready ? inOut(span(t, SOLID, SOLID + 1)) * 0.55 + span(t, SOLID, SOLID + 1) * 0.45 : 0;
        const wake = out(span(t, 0, 1.2));
        const push = inOut(span(x, 0.06, 1));
        const wide = Math.hypot(width, height) / 2;
        const zoom = Math.exp(Math.log((wide * 1.12) / (VISOR.h * unit)) * push) * (1 + 0.035 * smooth(span(t, SOLID, LEAVE + 1)));
        const start: [number, number] = [VISOR.x * unit, VISOR.y * unit + middle];
        const centre: [number, number] = [start[0] * (1 - push), start[1] * (1 - push)];
        const view: [number, number] = [width / 2, height / 2];
        // the scene gives way as the camera passes through it
        const shade = 1 - smooth(span(zoom, 3, 12));
        const camera = {
            view, centre, unit, zoom, time: t, focus: [VISOR.x, VISOR.y] as [number, number],
            sway: -0.42 * (1 - smooth(span(t, 0, GATHER + 1))), tilt: 0.5 * (1 - out(span(t, GATHER + 0.5, WORDS + 1))),
        };
        const over = () => gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        over();
        bind(room.program, square, [['corner', 2]]);
        room.set({
            view, unit, time: t, core: [0, middle],
            ambient: wake * 0.9 + 0.35 * span(t, GATHER, WORDS),
            spark: (0.35 + 0.65 * wake) * (1 + 0.15 * Math.sin(t * 5)) * (1 - smooth(span(t, GATHER + 0.15, GATHER + 0.9))),
            streak: 0.5 * smooth(span(t, 0.25, 0.7)) * (1 - smooth(span(t, 0.7, 1.5))),
            halo: smooth(span(t, GATHER + 0.5, WORDS + 0.4)) * shade * 0.72,
        });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        const grow = span(t, 0.45, 2.15) * 1.75;
        const fade = 1 - smooth(span(t, GATHER + 0.1, GATHER + 0.8));
        if (fade > 0) {
            bind(wire.program, wireData, [['a', 3], ['b', 3], ['c', 3], ['info', 3]]);
            wire.set({ ...camera, grow, fade });
            gl.drawArrays(gl.LINES, 0, wires.length / 12);
        }
        if (solid > 0 && shade > 0) {
            bind(logo.program, square, [['corner', 2]]);
            logo.set({
                ...camera, solid, shade, sheen: -0.4 + 2.2 * smooth(span(t, SOLID + 0.75, SOLID + 2)),
                eyes: smooth(span(t, SOLID + 1.1, SOLID + 1.5)) * (0.55 + 0.45 * (1 - span(t, SOLID + 1.5, SOLID + 2.3))) + x,
            });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        if (shade > 0) {
            bind(dots.program, dotData, [['a', 3], ['b', 3], ['c', 3], ['info', 4]]);
            bind(dots.program, goalData, [['goal', 2], ['hue', 3]]);
            dots.set({ ...camera, grow, gather, solid, dust: wake * shade * (1 - 0.35 * gather), pixel: density });
            // once the logo is solid only the dust and nodes are left to draw
            const from = solid >= 1 ? runners : 0;
            gl.drawArrays(gl.POINTS, from, total - from);
        }
        if (leaving >= 0) {
            const lid = smooth(span(x, 0, 0.3));   // the visor opens like an eye
            const size: [number, number] = [VISOR.w * unit * zoom * (0.9 + 0.1 * lid), VISOR.h * unit * zoom * Math.max(0.02, lid)];
            bind(pane.program, square, [['corner', 2]]);
            pane.set({ view, core: centre, pane: size, cut: 0, strength: smooth(span(x, 0, 0.18)) * (1 - 0.6 * push) });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
            pane.set({ cut: 1, strength: smooth(span(x, 0.04, 0.4)) });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
    };

    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (!running) {
            if (!compiled()) return;
            if (!programs.every((program) => gl.getProgramParameter(program, gl.LINK_STATUS))) { lost(); return; }
            running = true;
        }
        const real = last ? (now - last) / 1000 : 0;
        last = now;
        const step = Math.min(real, 0.05);   // a busy moment pauses the film instead of skipping part of it

        // a slow device gets a coarser picture, never a slower film
        if (++drawn > 12 && real > 0.03) slow++;
        if (slow > 10 && sharpness > 0.5) { sharpness *= 0.7; slow = 0; resize(); }

        if (!ready && t + step > GATHER && leaving < 0) {
            waited += real;
            if (waited > 2.5) leave(1);
        } else {
            t += step;
        }
        if (!said && ready && t >= WORDS && leaving < 0) { said = true; cues.words(); }
        if (t >= LEAVE) leave(1);
        if (leaving >= 0) {
            leaving += step * pace;
            if (!revealed && leaving > LEAVE_LASTS * 0.36) { revealed = true; cues.reveal(); }
            if (leaving >= LEAVE_LASTS) { stop(); cues.done(); return; }
        }
        draw();
    };

    const skip = () => leave(1.35);
    const lost = () => { stop(); cues.done(); };
    const stop = () => {
        stopped = true;
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('webglcontextlost', lost);
        canvas.parentElement?.removeEventListener('click', skip);
    };
    window.addEventListener('resize', resize);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.parentElement?.addEventListener('click', skip);
    frame = requestAnimationFrame(tick);

    return { skip, stop };
}
