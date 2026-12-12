// Geometry for the hero background: a side view of a human brain made of neurons,
// wired into a wider network that covers the whole banner.

type Point = [number, number];

export type Neuron = {
    x: number; y: number; // where it is drawn this frame
    homeX: number; homeY: number;
    size: number;
    colour: number; // index into COLOURS
    brain: boolean;
    glow: number; // 1 just after a signal arrives, fading to 0
    phase: number;
    links: number[];
    hops: number; // links between this neuron and the centre of the brain
};

export type Edge = { a: number; b: number; contour: boolean }; // contour edges draw the brain's shape

export const COLOURS = ['#F97316', '#EC4899', '#8B5CF6', '#3B82F6', '#22D3EE'];

// Brain in its own units, facing left.
const OUTLINE: Point[] = [
    [10, 48], [7, 38], [10, 28], [17, 18], [27, 11], [39, 6], [52, 4], [65, 6], [76, 11], [86, 19], [93, 29], [95, 40],
    [92, 50], [85, 55], [87, 62], [81, 69], [71, 70], [63, 65], [62, 72], [61, 80], [54, 80], [52, 70], [49, 63],
    [41, 65], [31, 63], [24, 59], [22, 53], [15, 52],
];

const FOLDS: Point[][] = [
    [[52, 6], [47, 15], [53, 23], [46, 32], [50, 41]],
    [[22, 53], [34, 47], [47, 46], [59, 41], [68, 33]],
    [[11, 34], [22, 33], [27, 24], [37, 23], [38, 13]],
    [[17, 43], [28, 40], [34, 33], [43, 35]],
    [[64, 9], [65, 19], [75, 22], [78, 32], [91, 36]],
    [[57, 15], [59, 27], [69, 41], [81, 40], [90, 47]],
    [[28, 57], [42, 54], [57, 55], [70, 50], [84, 54]],
    [[64, 63], [74, 60], [85, 56]],
];

// Smooth curve (Catmull-Rom) through the points, returned as points spaced `gap` apart.
const trace = (points: Point[], gap: number, closed: boolean): Point[] => {
    const n = points.length;
    const at = (i: number) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    const out: Point[] = [points[0]];
    let travelled = 0;
    let [px, py] = points[0];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        for (let step = 1; step <= 14; step++) {
            const t = step / 14;
            const [x, y] = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t
                + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
            travelled += Math.hypot(x - px, y - py);
            [px, py] = [x, y];
            if (travelled >= gap) {
                out.push([x, y]);
                travelled = 0;
            }
        }
    }
    return out;
};

const inside = (x: number, y: number, polygon: Point[]) => {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
};

export function buildGraph(width: number, height: number) {
    const wide = width >= 1024;
    const column = Math.min(width, 1320);
    // On wide screens the brain sits right of the text; on narrow ones, below it.
    const brainWidth = wide ? Math.min(column * 0.46, (height - 150) * 1.15) : Math.min(width * 0.9, 480);
    const scale = brainWidth / 88;
    const centreX = wide ? width / 2 + column * 0.23 : width / 2;
    const centreY = wide ? height * 0.52 : height - 38 * scale - 52;
    const place = (x: number, y: number): Point => [centreX + (x - 51) * scale, centreY + (y - 42) * scale];

    const neurons: Neuron[] = [];
    const edges: Edge[] = [];

    const add = (x: number, y: number, brain: boolean, colourAt: number, size: number) => {
        neurons.push({
            x, y, homeX: x, homeY: y, size, brain,
            colour: Math.max(0, Math.min(COLOURS.length - 1, Math.floor(colourAt * COLOURS.length))),
            glow: 0, phase: Math.random() * Math.PI * 2, links: [], hops: Infinity,
        });
        return neurons.length - 1;
    };
    const link = (a: number, b: number, contour = false) => {
        if (a === b || neurons[a].links.includes(b)) return;
        neurons[a].links.push(b);
        neurons[b].links.push(a);
        edges.push({ a, b, contour });
    };
    const distance = (a: number, b: number) =>
        Math.hypot(neurons[a].homeX - neurons[b].homeX, neurons[a].homeY - neurons[b].homeY);
    const nearest = (of: number, among: number[], count: number, within = Infinity) =>
        among
            .filter((i) => i !== of)
            .map((i) => [i, distance(of, i)])
            .filter(([, d]) => d <= within)
            .sort((a, b) => a[1] - b[1])
            .slice(0, count)
            .map(([i]) => i);

    const brainNeuron = (x: number, y: number, size: number) => add(...place(x, y), true, (x - 7) / 89, size);

    // Outline and folds: chains of neurons.
    const gap = Math.max(2.1, 7 / scale);
    const chain = (points: Point[], closed: boolean, size: number) => {
        const ids = points.map(([x, y]) => brainNeuron(x, y, size));
        ids.forEach((id, i) => {
            if (i + 1 < ids.length) link(id, ids[i + 1], true);
        });
        if (closed) link(ids[ids.length - 1], ids[0], true);
        return ids;
    };
    const outline = chain(trace(OUTLINE, gap, true), true, 2.8);
    FOLDS.forEach((fold) => chain(trace(fold, gap * 1.2, false), false, 2.2));

    // Filling: evenly scattered neurons inside the outline.
    const filling: number[] = [];
    const wanted = Math.round(Math.min(210, brainWidth * 0.36));
    const spaced: Point[] = [];
    for (let tries = 0; tries < 6000 && spaced.length < wanted; tries++) {
        const x = 7 + Math.random() * 89;
        const y = 4 + Math.random() * 76;
        if (!inside(x, y, OUTLINE) || spaced.some(([a, b]) => Math.hypot(a - x, b - y) < 3.6)) continue;
        spaced.push([x, y]);
        filling.push(brainNeuron(x, y, 1.8));
    }
    const brainIds = neurons.map((_, i) => i);
    filling.forEach((id) => nearest(id, brainIds, 3).forEach((other) => link(id, other)));

    // The wider network: a jittered grid over the whole banner, left clear around the brain.
    const spacing = Math.max(78, Math.sqrt((width * height) / 150));
    const outer: number[] = [];
    for (let gy = spacing / 2; gy < height; gy += spacing) {
        for (let gx = spacing / 2; gx < width; gx += spacing) {
            const x = gx + (Math.random() - 0.5) * spacing * 0.85;
            const y = gy + (Math.random() - 0.5) * spacing * 0.85;
            const bx = (x - centreX) / scale + 51;
            const by = (y - centreY) / scale + 42;
            if (inside((bx - 51) * 0.86 + 51, (by - 42) * 0.86 + 42, OUTLINE)) continue;
            outer.push(add(x, y, false, x / width, Math.random() < 0.12 ? 4 : 2.4));
        }
    }
    outer.forEach((id) => nearest(id, outer, 3, spacing * 1.8).forEach((other) => link(id, other)));
    // Axons joining the network to the brain.
    outer.forEach((id) => nearest(id, outline, 1, spacing * 1.35).forEach((other) => link(id, other)));

    // Count hops outwards from the centre of the brain, so signals know which way it is.
    const [coreX, coreY] = place(50, 38);
    let frontier = brainIds.filter((i) => Math.hypot(neurons[i].homeX - coreX, neurons[i].homeY - coreY) < 11 * scale);
    if (!frontier.length) frontier = [0];
    frontier.forEach((i) => { neurons[i].hops = 0; });
    for (;;) {
        while (frontier.length) {
            const next: number[] = [];
            for (const i of frontier) {
                for (const j of neurons[i].links) {
                    if (neurons[j].hops > neurons[i].hops + 1) {
                        neurons[j].hops = neurons[i].hops + 1;
                        next.push(j);
                    }
                }
            }
            frontier = next;
        }
        // Wire any stranded group to the closest connected neuron, then count again from there.
        const stranded = neurons.findIndex((n) => n.hops === Infinity);
        if (stranded < 0) break;
        const connected = neurons.map((_, i) => i).filter((i) => neurons[i].hops !== Infinity);
        const [bridge] = nearest(stranded, connected, 1);
        link(stranded, bridge);
        neurons[stranded].hops = neurons[bridge].hops + 1;
        frontier = [stranded];
    }

    return { neurons, edges };
}
