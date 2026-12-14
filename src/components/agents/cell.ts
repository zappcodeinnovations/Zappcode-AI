// The robot cell: nine agent modules on an arc and the geometry of the arm that serves them.

export const STAGE = { width: 800, height: 640 };
export const SHOULDER = { x: 400, y: 500 };
export const UPPER = 190;
const FORE = 170;

const CENTRE = { x: 400, y: 400 };
const MODULE_RADIUS = 320;
export const DOCK_RADIUS = 215; // where the wrist stops, short of the module
const RETRACT = 60; // how far the arm pulls in while it swings across

/** Modules run left to right along the arc, in the order data travels. */
export const angleOf = (index: number) => 195 - index * 26.25;

const onArc = (degrees: number, radius: number) => {
    const rad = (degrees * Math.PI) / 180;
    return { x: CENTRE.x + radius * Math.cos(rad), y: CENTRE.y - radius * Math.sin(rad) };
};

export const moduleAt = (index: number) => onArc(angleOf(index), MODULE_RADIUS);

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const degrees = (from: { x: number; y: number }, to: { x: number; y: number }) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

/** Where the wrist is and which way the hand points. */
export type Grip = { x: number; y: number; hand: number };

/** The joints that put the arm's wrist there. */
export function joints(wrist: { x: number; y: number }) {
    const dx = wrist.x - SHOULDER.x;
    const dy = SHOULDER.y - wrist.y;
    const reach = clamp(Math.hypot(dx, dy), Math.abs(UPPER - FORE) + 1, UPPER + FORE - 1);
    const heading = Math.atan2(dy, dx);
    const bend = Math.acos(clamp((UPPER * UPPER + reach * reach - FORE * FORE) / (2 * UPPER * reach), -1, 1));
    // The elbow leans toward upright, and passes smoothly through the middle instead of snapping over.
    const lean = clamp((90 - (heading * 180) / Math.PI) / 30, -1, 1);
    const elbow = {
        x: SHOULDER.x + UPPER * Math.cos(heading + lean * bend),
        y: SHOULDER.y - UPPER * Math.sin(heading + lean * bend),
    };
    return {
        elbow,
        upper: degrees(SHOULDER, elbow),
        fore: degrees(elbow, wrist),
        foreLength: Math.hypot(wrist.x - elbow.x, wrist.y - elbow.y),
    };
}

/** The wrist at `angle` on the arc, the hand pointing out at the module there. */
export const dock = (angle: number, radius = DOCK_RADIUS): Grip => ({ ...onArc(angle, radius), hand: -angle });

/** The pose a fraction `t` of the way from one module to another. */
export function swing(from: number, to: number, t: number): Grip {
    return dock(from + (to - from) * t, DOCK_RADIUS - RETRACT * Math.sin(Math.PI * t));
}

/** The shortest turn, in degrees, that covers `angle`. */
export const turn = (angle: number) => ((((angle + 180) % 360) + 360) % 360) - 180;

/** The pose for a wrist dragged toward any point: held within reach, and clear of the base. */
export function dragged(x: number, y: number): Grip {
    let dx = x - SHOULDER.x;
    let dy = Math.min(y, SHOULDER.y - 20) - SHOULDER.y;
    const away = Math.hypot(dx, dy);
    const scale = clamp(away, 100, UPPER + FORE - 2) / (away || 1);
    dx *= scale;
    dy *= scale;
    const wrist = { x: SHOULDER.x + dx, y: SHOULDER.y + dy };
    // Far from the middle the hand points outward, like at a module; close in it follows the forearm.
    const { fore } = joints(wrist);
    const outward = clamp((Math.hypot(wrist.x - CENTRE.x, wrist.y - CENTRE.y) - 70) / 100, 0, 1);
    return { ...wrist, hand: fore + turn(degrees(CENTRE, wrist) - fore) * outward };
}

/** The module the gripper is touching, if any. */
export function touching({ x, y, hand }: Grip, count: number) {
    const rad = (hand * Math.PI) / 180;
    const tip = { x: x + 55 * Math.cos(rad), y: y + 55 * Math.sin(rad) };
    for (let i = 0; i < count; i++) {
        const spot = moduleAt(i);
        if (Math.hypot(spot.x - tip.x, spot.y - tip.y) < 70) return i;
    }
    return null;
}

/** Where the balancing piston is pinned: a point on the base, and how far along the upper arm. */
export const BALANCER = { x: 458, y: 548, pin: 82 };

/** The forearm tapers from the elbow to the wrist, however long the pose makes it. */
export const forearm = (length: number) => ({
    body: `M-4,-23 L${length * 0.34},-19 L${length},-11 V11 L${length * 0.34},19 L-4,23 Z`,
    light: `M26,-15 L${length - 14},-7`,
});

/** The cable looping from the elbow to the wrist. */
export const hose = (length: number) => `M-30,-19 C${length * 0.18},-52 ${length * 0.68},-36 ${length - 10},-10`;

// The automatic run, in milliseconds: the arm sets off for the next agent every CYCLE.
export const CYCLE = 5000;
export const GRAB = 350; // closing the grip before it leaves
export const MOVE = 1400; // the swing itself
export const DWELL = CYCLE - GRAB - MOVE; // scanning the module
