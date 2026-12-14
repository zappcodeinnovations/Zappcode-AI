// The agents drawn as a metro line: where each station sits and how the track runs between them.
// Stations are listed in the order data travels.

export const lines = {
    sense: { name: 'Sense', color: '#0EA5E9', job: 'watches what changes' },
    plan: { name: 'Plan', color: '#2563EB', job: 'works out what to do' },
    act: { name: 'Act', color: '#F97316', job: 'gets it done' },
} as const;

export type LineId = keyof typeof lines;
type Point = readonly [number, number];
type Station = {
    /** Matches the name in `agents`. */
    agent: string;
    short: string;
    line: LineId;
    at: Point;
    label: 'above' | 'below' | 'left';
    /** Corners the track turns on its way to the next station. */
    via: Point[];
};

export const MAP = { width: 1200, height: 420 };

export const stations: Station[] = [
    { agent: 'Market Signal Agent', short: 'Market Signal', line: 'sense', at: [90, 90], label: 'above', via: [] },
    { agent: 'Competitor Agent', short: 'Competitor', line: 'sense', at: [260, 90], label: 'above', via: [[330, 90], [410, 170]] },
    { agent: 'Deviation Agent', short: 'Deviation', line: 'sense', at: [450, 170], label: 'below', via: [] },
    { agent: 'Forecast Agent', short: 'Forecast', line: 'plan', at: [640, 170], label: 'below', via: [[680, 170], [760, 90]] },
    { agent: 'Pricing Agent', short: 'Pricing', line: 'plan', at: [800, 90], label: 'above', via: [] },
    { agent: 'Promotion Agent', short: 'Promotion', line: 'plan', at: [990, 90], label: 'above', via: [[1030, 90], [1110, 170]] },
    { agent: 'Scenario Agent', short: 'Scenario', line: 'plan', at: [1110, 240], label: 'left', via: [[1110, 260], [1040, 330]] },
    { agent: 'Executive Insight Agent', short: 'Executive Insight', line: 'act', at: [880, 330], label: 'below', via: [] },
    // the last stretch runs back to the start, which is what closes the loop
    { agent: 'ERP Action Agent', short: 'ERP Action', line: 'act', at: [580, 330], label: 'below', via: [[170, 330], [90, 250]] },
];

/** The track from station `i` to the next one, as the points it passes through. */
export const stretch = (i: number): Point[] => [stations[i].at, ...stations[i].via, stations[(i + 1) % stations.length].at];

const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

const track: Point[] = stations.flatMap((_, i) => stretch(i).slice(0, -1)).concat([stations[0].at]);
const distances = track.reduce<number[]>((all, point, i) => (i ? [...all, all[i - 1] + length(track[i - 1], point)] : [0]), []);

export const LOOP = distances[distances.length - 1];

/** How far along the loop each station is. */
export const stops = stations.map(({ at }) => distances[track.findIndex((p) => p[0] === at[0] && p[1] === at[1])]);

/** Where on the map (and at what angle) a train sits after travelling `distance` round the loop. */
export function positionAt(distance: number) {
    const d = ((distance % LOOP) + LOOP) % LOOP;
    const next = Math.max(1, distances.findIndex((total) => total >= d));
    const a = track[next - 1];
    const b = track[next];
    const t = (d - distances[next - 1]) / (length(a, b) || 1);
    return {
        x: a[0] + (b[0] - a[0]) * t,
        y: a[1] + (b[1] - a[1]) * t,
        angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
    };
}
