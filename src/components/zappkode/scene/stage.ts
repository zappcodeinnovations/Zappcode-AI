import { createContext, useContext, type RefObject } from 'react';
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';

// What every part of the 3D office reads on each frame.
export type Stage = {
    /** section the page has scrolled to, 0 (About) to 6 (Contact), with fractions between */
    target: number;
    /** the same, smoothed */
    scroll: number;
    /** the opening build of the gate, 0 to 1 */
    intro: number;
    /** finished build steps: intro + scroll, so 0 is a bare plot and 7 is lights on */
    built: number;
    night: number;
    /** no movement, for visitors who ask for reduced motion */
    still: boolean;
};

export const StageContext = createContext<RefObject<Stage> | null>(null);

export function useStage() {
    const stage = useContext(StageContext);
    if (!stage) throw new Error('StageContext is missing');
    return stage;
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => value * value * (3 - 2 * value);
/** overshoots a little and settles, like something being set down */
export const settle = (value: number) => 1 + 2.2 * (value - 1) ** 3 + 1.2 * (value - 1) ** 2;

const paint = (color: string, roughness = 0.85, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });

export const paints = {
    cream: paint('#f1dcc0'),
    creamShade: paint('#e2c7a4'),
    red: paint('#a83a24', 0.7),
    tile: paint('#b8452a', 0.6),
    tileDark: paint('#94321f', 0.65),
    iron: paint('#17171c', 0.45, 0.65),
    steel: paint('#c9ced6', 0.25, 0.9),
    wood: paint('#5a3418', 0.6),
    darkWood: paint('#2c1a0e', 0.6),
    board: paint('#15161a', 0.5),
    gold: paint('#d9a441', 0.35, 0.7),
    cloth: paint('#0f6b66', 0.95),
    trunk: paint('#9c6a40', 0.95),
    trunkDark: paint('#7a5031', 0.95),
    frond: new MeshStandardMaterial({ color: '#6fa22c', roughness: 0.8, side: DoubleSide, emissive: '#1f3a0a', emissiveIntensity: 0.55 }),
    leafA: new MeshStandardMaterial({ color: '#3f7a2b', roughness: 0.9, side: DoubleSide }),
    leafB: new MeshStandardMaterial({ color: '#6c9c2c', roughness: 0.9, side: DoubleSide }),
    scooter: paint('#1a1c22', 0.3, 0.55),
    tyre: paint('#0c0c0e', 0.9),
    glass: new MeshStandardMaterial({ color: '#2b2a33', roughness: 0.15, metalness: 0.4, emissive: '#ffb24a', emissiveIntensity: 0 }),
    bulb: new MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffb347', emissiveIntensity: 0.2 }),
};

/** A square canvas turned into a repeating texture. */
export function canvasTexture(size: number, draw: (c: CanvasRenderingContext2D, size: number) => void, repeat = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    draw(canvas.getContext('2d')!, size);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat, repeat);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

/** One palm frond: a drooping spine with thin leaflets down both sides, pointing along +x. */
export function frondGeometry(length = 2.6) {
    const points: number[] = [];
    const spine = (t: number) => [t * length, Math.sin(t * 2.4) * 0.55 - t * t * 0.95, 0];
    const steps = 22;
    for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const [x, y] = spine(t);
        const reach = Math.sin(Math.PI * (0.12 + t * 0.85)) * 0.72;
        for (const side of [1, -1]) {
            // a leaflet is one long triangle from the spine out and slightly down
            points.push(x - 0.07, y, 0, x + 0.07, y, 0, x + 0.42, y - 0.22 * reach, side * reach);
        }
        const [nx, ny] = spine((i + 1) / steps);
        points.push(x, y + 0.025, 0, x, y - 0.025, 0, nx, ny, 0);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    geometry.computeVertexNormals();
    return geometry;
}
