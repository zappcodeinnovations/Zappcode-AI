import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import robot from '../../assets/hero/robot.webp';
import headMap from '../../assets/hero/robot-head.png';
import lightMap from '../../assets/hero/robot-light.png';

// The banner robot, brought to life from its one picture by a small WebGL shader.
// Only the head moves: it turns left/right and up/down after the pointer, as a rounded
// shape would, while the body, hands and hologram board stay perfectly still.
// The eyes follow and blink, and light runs round the rings, the dial and the globe.
// Coordinates are pixels of the 1440x887 picture.

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
    uv = vec2(corner.x + 1.0, 1.0 - corner.y) / 2.0;
    gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D picture, headMap, lightMap;
uniform vec2 look;      // where the pointer is, -1..1
uniform float time, blink, spin, hover;

const vec2 SIZE = vec2(1440.0, 887.0);

vec4 robot(vec2 p) {
    vec2 inside = step(vec2(0.0), p) * step(p, SIZE);
    return texture2D(picture, p / SIZE) * inside.x * inside.y;
}

// An eye is the almond between two curves from corner a to corner b.
// Returns: x = how far along, y = distance across, z = upper edge, w = lower edge.
vec4 eye(vec2 p, vec2 a, vec2 b, float top, float bottom) {
    vec2 axis = b - a;
    float t = dot(p - a, axis) / dot(axis, axis);
    float across = dot(p - a, normalize(vec2(-axis.y, axis.x)));
    float arc = max(4.0 * t * (1.0 - t), 0.0);
    return vec4(t, across, top * arc, bottom * arc);
}

float within(vec4 e) {
    return step(0.0, e.x) * step(e.x, 1.0) * smoothstep(e.z - 1.5, e.z + 1.0, e.y) * (1.0 - smoothstep(e.w - 1.0, e.w + 1.5, e.y));
}

// Draws the eyelid coming down: skin borrowed from just above the eye, with a dark lash line.
vec3 lid(vec3 colour, vec2 p, vec2 a, vec2 b, float top, float bottom) {
    vec4 e = eye(p, a, b, top, bottom);
    if (blink < 0.02 || e.x <= 0.0 || e.x >= 1.0) return colour;
    float edge = mix(e.z - 2.0, e.w + 2.0, blink);
    float covered = smoothstep(e.z - 3.0, e.z - 1.0, e.y) * (1.0 - smoothstep(edge - 1.0, edge + 1.0, e.y));
    vec2 axis = b - a;
    vec2 above = a + axis * e.x + normalize(vec2(-axis.y, axis.x)) * (e.z - 9.0 - (edge - e.y) * 0.2);
    colour = mix(colour, robot(above).rgb, covered);
    float lash = exp(-pow((e.y - edge) / 1.5, 2.0)) * smoothstep(0.0, 0.25, e.x) * smoothstep(1.0, 0.75, e.x);
    return mix(colour, vec3(0.02, 0.05, 0.16), lash * min(blink * 3.0, 1.0) * 0.85);
}

float arc(float r, float angle, float radius, float turns) {
    float f = fract(angle * 2.0 + turns);
    return exp(-pow((r - radius) / 2.2, 2.0)) * smoothstep(0.35, 0.82, f) * (1.0 - smoothstep(0.82, 1.0, f));
}

// How far the head's surface at p has moved. Turning a rounded head shifts its middle most
// and its outline least, which reads as a turn rather than a lean.
vec2 turned(vec2 p) {
    float weight = texture2D(headMap, p / SIZE).r;
    vec2 n = (p - vec2(400.0, 190.0)) / vec2(215.0, 225.0);
    float bulge = sqrt(max(1.0 - dot(n, n), 0.0));
    return look * vec2(27.0, 19.0) * weight * (0.3 + 0.7 * bulge);
}

void main() {
    // a little headroom so the moving head is never cut off
    vec2 p = (uv * SIZE - vec2(720.0, 887.0)) / 0.985 + vec2(720.0, 887.0);

    vec2 s = p - turned(p);
    s = p - turned(s);   // refined once
    float tap = pow(max(sin(time * 2.1), 0.0), 3.0);   // pulse of the fingertip light

    // eyes follow the pointer
    vec2 gaze = look * vec2(3.5, 2.0) * (within(eye(s, vec2(461.0, 180.0), vec2(523.0, 207.0), -20.0, 5.0))
                                       + within(eye(s, vec2(565.0, 213.0), vec2(591.0, 220.0), -11.0, 11.0)));
    vec4 colour = robot(s - gaze);
    colour.rgb = lid(colour.rgb, s, vec2(461.0, 180.0), vec2(523.0, 207.0), -20.0, 5.0);
    colour.rgb = lid(colour.rgb, s, vec2(565.0, 213.0), vec2(591.0, 220.0), -11.0, 11.0);

    // the globe turns
    vec2 g = (s - vec2(1207.0, 378.0)) / 55.0;
    float r2 = dot(g, g);
    if (r2 < 1.0) {
        float lat = asin(g.y);
        float lon = atan(g.x, sqrt(1.0 - r2)) + time * 0.5;
        // swing back and forth over the well drawn middle of the picture; its squashed rim is never used
        float swing = 0.95 - abs(mod(lon + 0.95, 3.8) - 1.9);
        vec4 spun = robot(vec2(1207.0, 378.0) + vec2(sin(swing) * cos(lat), g.y) * 55.0);
        colour = mix(colour, spun, smoothstep(1.0, 0.9, r2));
    }

    // light: comets round the rings, arcs round the dial, a pulse at the fingertip
    vec4 ring = texture2D(lightMap, s / SIZE);
    float f = fract((ring.g - spin) * 2.0);
    float light = ring.r * (pow(f, 4.0) * (1.0 - smoothstep(0.88, 1.0, f)) * 1.5 + 0.08 * hover);

    vec2 d = (s - vec2(955.0, 216.0)) * vec2(1.08, 0.95);
    float r = length(d);
    float angle = atan(d.y, d.x) / 6.28318;
    light += (arc(r, angle, 33.0, spin * 3.0) + arc(r, angle, 51.0, -spin * 2.2) + arc(r, angle, 69.0, spin * 1.4)) * 0.75 * colour.a;

    float tip = length(s - vec2(944.0, 215.0));
    light += exp(-pow(tip / (11.0 + 9.0 * tap), 2.0)) * (0.3 + 0.6 * tap);
    light += exp(-pow((tip - 18.0 - 60.0 * fract(time * 0.67)) / 3.0, 2.0)) * (1.0 - fract(time * 0.67)) * 0.5 * colour.a;

    // eyes glow gently
    float iris = min(length(s - vec2(503.0, 189.0)), length(s - vec2(576.0, 217.0)));
    light += exp(-pow(iris / 7.0, 2.0)) * (0.12 + 0.1 * sin(time * 2.0) + 0.12 * hover) * (1.0 - blink);

    // a scan line down the hologram
    float onScreen = step(840.0, s.x) * step(s.x, 1262.0) * step(0.25, colour.b - colour.r);
    light += exp(-pow((s.y - mix(20.0, 640.0, fract(time * 0.22))) / 10.0, 2.0)) * 0.22 * onScreen * colour.a;

    light *= 1.0 + 0.35 * hover;
    colour.rgb += vec3(0.45, 0.85, 1.0) * light;
    colour.a = max(colour.a, min(light, 1.0));
    gl_FragColor = colour;
}`;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

function load(src: string) {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
}

export default function Robot3D() {
    const canvas = useRef<HTMLCanvasElement>(null);
    const still = useRef<HTMLImageElement>(null);
    const reduced = useReducedMotion();

    useEffect(() => {
        const view = canvas.current;
        const picture = still.current;
        if (reduced || !view || !picture) return;
        const gl = view.getContext('webgl', { antialias: false });
        if (!gl) return; // the still picture stays

        let stopped = false;
        let frame = 0;
        let visible = true;
        const textures: WebGLTexture[] = [];
        const program = gl.createProgram();
        const buffer = gl.createBuffer();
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

        // one triangle that covers the canvas
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const corner = gl.getAttribLocation(program, 'corner');
        gl.enableVertexAttribArray(corner);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

        const uniform = (name: string) => gl.getUniformLocation(program, name);
        const uLook = uniform('look');
        const uTime = uniform('time');
        const uBlink = uniform('blink');
        const uSpin = uniform('spin');
        const uHover = uniform('hover');

        const pointer = { x: 0, y: 0, at: -Infinity };
        const move = (event: PointerEvent) => {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
            pointer.at = performance.now();
        };
        const leave = () => { pointer.at = -Infinity; };
        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('pointerdown', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', leave);

        const size = new ResizeObserver(() => {
            const scale = Math.min(window.devicePixelRatio, 1.5);
            view.width = Math.round(view.clientWidth * scale);
            view.height = Math.round(view.clientHeight * scale);
        });
        size.observe(view);
        const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
        seen.observe(view);

        const showStill = () => {
            stopped = true;
            picture.style.opacity = '1';
            view.style.opacity = '0';
        };
        view.addEventListener('webglcontextlost', showStill);

        const state = { x: 0, y: 0, hover: 0, spin: 0, blinkAt: 1.8, over: false };
        let start = 0;
        let last = 0;

        const draw = (now: number) => {
            if (stopped) return;
            frame = requestAnimationFrame(draw);
            if (!visible) return;
            if (!start) start = last = now;
            const t = (now - start) / 1000;
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;

            // follow the pointer; with none about, look around slowly
            let toX = Math.sin(t * 0.45) * 0.55;
            let toY = Math.sin(t * 0.31) * 0.3;
            let over = false;
            if (now - pointer.at < 4000) {
                const box = view.getBoundingClientRect();
                toX = clamp((pointer.x - box.left - box.width * 0.36) / (window.innerWidth * 0.4));
                toY = clamp((pointer.y - box.top - box.height * 0.24) / (window.innerHeight * 0.45));
                over = pointer.x > box.left && pointer.x < box.right && pointer.y > box.top && pointer.y < box.bottom;
            }
            const ease = 1 - Math.exp(-dt * 3.5);
            state.x += (toX - state.x) * ease;
            state.y += (toY - state.y) * ease;
            state.hover += ((over ? 1 : 0) - state.hover) * ease;
            state.spin += dt * (0.2 + state.hover * 0.25);

            // blink every few seconds, and once when the pointer arrives
            if (over && !state.over && t > state.blinkAt - 1.5) state.blinkAt = t;
            state.over = over;
            const phase = (t - state.blinkAt) / 0.24;
            const blink = phase > 0 && phase < 1 ? Math.min(Math.sin(phase * Math.PI) * 1.25, 1) : 0;
            if (phase >= 1) state.blinkAt = t + 2.2 + Math.random() * 2.8;

            gl.viewport(0, 0, view.width, view.height);
            gl.uniform2f(uLook, state.x, state.y);
            gl.uniform1f(uTime, t);
            gl.uniform1f(uBlink, blink);
            gl.uniform1f(uSpin, state.spin % 1000);
            gl.uniform1f(uHover, state.hover);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            picture.style.opacity = '0';
            view.style.opacity = '1';
        };

        Promise.all([load(robot), load(headMap), load(lightMap)]).then((images) => {
            if (stopped) return;
            ['picture', 'headMap', 'lightMap'].forEach((name, unit) => {
                const texture = gl.createTexture();
                textures.push(texture);
                gl.activeTexture(gl.TEXTURE0 + unit);
                gl.bindTexture(gl.TEXTURE_2D, texture);
                // the maps are numbers, not colours: upload them untouched
                gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 0);
                gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, unit === 0 ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[unit]);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                // the ring map holds positions that wrap round, so its texels must not be blended
                const filter = unit === 2 ? gl.NEAREST : gl.LINEAR;
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
                gl.uniform1i(uniform(name), unit);
            });
            frame = requestAnimationFrame(draw);
        }).catch(showStill);

        return () => {
            stopped = true;
            cancelAnimationFrame(frame);
            size.disconnect();
            seen.disconnect();
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', move);
            document.documentElement.removeEventListener('pointerleave', leave);
            view.removeEventListener('webglcontextlost', showStill);
            textures.forEach((texture) => gl.deleteTexture(texture));
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            picture.style.opacity = '1';
            view.style.opacity = '0';
        };
    }, [reduced]);

    return (
        <div className="relative h-full w-full">
            <img ref={still} src={robot} alt="" fetchPriority="high" draggable={false} className="absolute inset-0 h-full w-full" />
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full opacity-0" />
        </div>
    );
}
