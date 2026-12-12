// One water ripple shared by the whole banner. A tap starts a ring that travels outwards across
// the screen; the 3D model, the neurons and the words all ask this for how far to sway, so the
// whole banner moves as one surface.

export const ripple = { x: 0, y: 0, at: -Infinity };

const SPEED = 420;      // px per second
const LIFE = 5;       // seconds
const REACH = 560;      // how thick the ring is, in px

export function drop(x: number, y: number) {
    ripple.x = x;
    ripple.y = y;
    ripple.at = performance.now();
}

// How far a point at (x, y) is pushed right now, in px, along the way out from the drop.
export function sway(x: number, y: number, now = performance.now()) {
    const t = (now - ripple.at) / 1000;
    if (t < 0 || t > LIFE) return { dx: 0, dy: 0, lift: 0 };
    const rx = x - ripple.x;
    const ry = y - ripple.y;
    const d = Math.hypot(rx, ry) || 1;
    const off = d - SPEED * t;
    const fade = Math.exp(-t * 0.6) / (1 + d / 1100);
    const lift = Math.exp(-(off * off) / (REACH * REACH)) * Math.cos(off / 70) * fade;
    const push = 15 * lift;
    return { dx: (rx / d) * push, dy: (ry / d) * push, lift };
}
