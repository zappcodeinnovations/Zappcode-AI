import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MotionValue } from 'framer-motion';
import type { Accent, WorkPoster } from '../../data/ukEcommerceContent';

// The "Selected client work" orbit: printed campaign sheets on a tilted loop, seen from inside it. Each sheet
// bows gently across its width. Coming forward it grows, brightens and turns to face the visitor; going behind
// the light it shrinks and dims. The gallery around it owns `offset`, the featured poster as a running number
// (2.4 = between the third and fourth), and this scene draws whatever that says, only when it changes.

export type Rect = { left: number; top: number; width: number; height: number };

const FOV = 30;
const CAMERA_Z = 12;
const HEIGHT = 2.6;
const WIDTH = HEIGHT * 0.75; // every poster is cropped to 3:4
const BOW = 0.15; // how far the long edges curl towards the visitor
const RIM = 0.02; // the thin accent border
const TURN = 0.35; // how much each sheet turns with the loop rather than facing the visitor

const ACCENT: Record<Accent, string> = { orange: '#F98610', magenta: '#F42388', violet: '#B40AE3', cyan: '#13C8EA' };
const PLACEHOLDER = new THREE.Color('#2a2328');

/**
 * The loop, one point per poster, set out in screen terms so it fits any stage: [across (-1 left … 1 right), up (-1 … 1), distance
 * from the camera]. Posters travel from the second point to the first, the featured spot, and then on round.
 * Wide stages: out of the upper background to the large poster on the left, past along the lower edge and
 * back up the right side. Narrow stages: one large poster, with its neighbours small at either side.
 */
const LOOP = {
    wide: [[-0.42, 0.0, 7.0], [-0.02, 0.36, 14.5], [0.36, 0.44, 19.5], [0.74, 0.26, 16.5], [0.86, -0.3, 12.5], [0.3, -0.8, 10.5]],
    narrow: [[0, 0.24, 9.8], [0.84, 0.3, 15], [0.4, 0.62, 21], [-0.4, 0.62, 21], [-0.9, 0.36, 18], [-0.84, 0.3, 15]],
} satisfies Record<string, [number, number, number][]>;

function loopFor(aspect: number, narrow: boolean) {
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const points = (narrow ? LOOP.narrow : LOOP.wide).map(([x, y, d]) => new THREE.Vector3(x * half * d * aspect, y * half * d, CAMERA_Z - d));
    return { curve: new THREE.CatmullRomCurve3(points, true, 'centripetal'), near: CAMERA_Z - points[0].z, far: 19.5 };
}

/** A plane that bows across its width, edges forward; `half` is the poster's half-width, so the rim follows the same curve. */
function bowed(width: number, height: number, half: number) {
    const geometry = new THREE.PlaneGeometry(width, height, 32, 1);
    const position = geometry.attributes.position;
    for (let k = 0; k < position.count; k++) {
        const x = position.getX(k) / half;
        position.setZ(k, BOW * (x * x - 1 / 3));
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    return geometry;
}

/** Crops a texture to 3:4 around the poster's focus, the same crop CSS object-position gives the HTML copy. */
function crop(texture: THREE.Texture, [fx, fy]: [number, number]) {
    const { width, height } = texture.image as { width: number; height: number };
    const ratio = width / height;
    const target = WIDTH / HEIGHT;
    if (ratio > target) {
        texture.repeat.set(target / ratio, 1);
        texture.offset.set((1 - target / ratio) * fx, 0);
    } else {
        texture.repeat.set(1, ratio / target);
        texture.offset.set(0, (1 - ratio / target) * (1 - fy));
    }
}

/** The featured poster's picture first; the rest together once the browser has a moment. */
function usePosterTextures(posters: WorkPoster[], first: number, onFirst: () => void) {
    const gl = useThree((s) => s.gl);
    const [textures, setTextures] = useState<(THREE.Texture | null)[]>(() => posters.map(() => null));
    const [start] = useState(first);
    const ready = useRef(onFirst);
    useEffect(() => { ready.current = onFirst; });

    useEffect(() => {
        let cancelled = false;
        const loaded: THREE.Texture[] = [];
        const loader = new THREE.TextureLoader();
        const idle = () => new Promise<void>((done) => ('requestIdleCallback' in window ? requestIdleCallback(() => done(), { timeout: 800 }) : setTimeout(done, 200)));

        const load = async (i: number) => {
            const texture = await loader.loadAsync(posters[i].image.src).catch(() => null);
            if (!texture) return;
            if (cancelled) {
                texture.dispose();
                return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
            crop(texture, posters[i].image.focus);
            loaded.push(texture);
            setTextures((before) => before.map((t, j) => (j === i ? texture : t)));
        };

        (async () => {
            await load(start);
            if (cancelled) return;
            ready.current();
            await idle();
            if (!cancelled) await Promise.all(posters.map((_, i) => (i === start ? null : load(i))));
        })();

        return () => {
            cancelled = true;
            loaded.forEach((t) => t.dispose());
        };
    }, [posters, start, gl]);

    return textures;
}

type SceneProps = {
    posters: WorkPoster[];
    offset: MotionValue<number>;
    /** the poster that has left the orbit for its case study */
    hidden: number | null;
    onPick: (index: number) => void;
    onHover: (over: boolean) => void;
    /** where the featured poster sits on the stage, in CSS pixels, whenever the stage changes size */
    onFeaturedRect: (rect: Rect) => void;
    onReady: () => void;
};

/** Places a sheet on the loop at `u` (0 is the featured spot): facing the visitor, turned a little with the loop. */
function place(object: THREE.Object3D, curve: THREE.CatmullRomCurve3, u: number, camera: THREE.Camera, tangent: THREE.Vector3) {
    curve.getPoint(u, object.position);
    object.lookAt(camera.position);
    curve.getTangent(u, tangent);
    let angle = Math.atan2(-tangent.z, tangent.x);
    if (angle > Math.PI / 2) angle -= Math.PI;
    if (angle < -Math.PI / 2) angle += Math.PI;
    object.rotateY(angle * TURN);
}

const wrap = (value: number, n: number) => ((((value % n) + n) % n) + n / 2) % n - n / 2;

function Orbit({ posters, offset, hidden, onPick, onHover, onFeaturedRect, onReady }: SceneProps) {
    const n = posters.length;
    const size = useThree((s) => s.size);
    const invalidate = useThree((s) => s.invalidate);
    const narrow = size.width < 640;
    const loop = useMemo(() => loopFor(size.width / size.height, narrow), [size.width, size.height, narrow]);
    const sheet = useMemo(() => bowed(WIDTH, HEIGHT, WIDTH / 2), []);
    const rim = useMemo(() => bowed(WIDTH + RIM * 2, HEIGHT + RIM * 2, WIDTH / 2), []);
    const textures = usePosterTextures(posters, Math.round(offset.get()) % n, onReady);
    const groups = useRef<(THREE.Group | null)[]>([]);
    const shown = useRef<boolean[]>([]);
    const measure = useRef(true);
    const report = useRef(onFeaturedRect);
    useEffect(() => { report.current = onFeaturedRect; });

    // draw again whenever the gallery moves, a picture arrives, a poster leaves or the stage changes
    useEffect(() => offset.on('change', () => invalidate()), [offset, invalidate]);
    useEffect(() => {
        measure.current = true;
        invalidate();
    }, [loop, hidden, textures, invalidate]);

    useEffect(() => () => {
        sheet.dispose();
        rim.dispose();
    }, [sheet, rim]);

    useFrame((state) => {
        const camera = state.camera;
        const featured = offset.get();
        const tangent = new THREE.Vector3();

        groups.current.forEach((group, i) => {
            if (!group) return;
            const along = wrap(i - featured, n);
            const u = (((along / n) % 1) + 1) % 1;
            place(group, loop.curve, u, camera, tangent);

            // brighter as it comes forward; on a narrow stage only the featured poster and its neighbours show
            const distance = CAMERA_Z - group.position.z;
            const depth = THREE.MathUtils.clamp((distance - loop.near) / (loop.far - loop.near), 0, 1);
            let light = (1 - 0.8 * depth ** 0.75) * (1 - 0.22 * Math.min(1, Math.abs(along)));
            if (narrow) light *= THREE.MathUtils.clamp(1 - (Math.abs(along) - 1) / 0.5, 0, 1);
            const visible = light > 0.01 && i !== hidden;
            group.visible = visible;
            shown.current[i] = visible;

            const [poster, border] = group.children as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[];
            if (poster.material.map) poster.material.color.setScalar(light);
            else poster.material.color.copy(PLACEHOLDER).multiplyScalar(light);
            border.material.color.set(ACCENT[posters[i].accent]).multiplyScalar(0.25 + light * 0.75);
        });

        // the featured spot on the stage, for the HTML button laid over it and for the flight to the case study
        if (measure.current) {
            measure.current = false;
            const spot = new THREE.Object3D();
            place(spot, loop.curve, 0, camera, tangent);
            spot.updateMatrixWorld();
            const box = sheet.boundingBox!;
            let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
            for (const x of [box.min.x, box.max.x]) {
                for (const y of [box.min.y, box.max.y]) {
                    for (const z of [box.min.z, box.max.z]) {
                        const p = new THREE.Vector3(x, y, z).applyMatrix4(spot.matrixWorld).project(camera);
                        const sx = ((p.x + 1) / 2) * state.size.width;
                        const sy = ((1 - p.y) / 2) * state.size.height;
                        left = Math.min(left, sx); right = Math.max(right, sx);
                        top = Math.min(top, sy); bottom = Math.max(bottom, sy);
                    }
                }
            }
            report.current({ left, top, width: right - left, height: bottom - top });
        }
    });

    return (
        <>
            {posters.map((poster, i) => (
                <group key={poster.id} ref={(g) => { groups.current[i] = g; }}>
                    <mesh
                        geometry={sheet}
                        onClick={(event) => {
                            event.stopPropagation();
                            if (shown.current[i]) onPick(i);
                        }}
                        onPointerOver={(event) => {
                            event.stopPropagation();
                            if (shown.current[i]) onHover(true);
                        }}
                        onPointerOut={() => onHover(false)}
                    >
                        {/* a new material once the picture arrives, so three.js compiles it with the map */}
                        <meshBasicMaterial key={textures[i] ? 'picture' : 'blank'} map={textures[i]} side={THREE.DoubleSide} toneMapped={false} />
                    </mesh>
                    <mesh geometry={rim} position-z={-0.012}>
                        <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
                    </mesh>
                </group>
            ))}
        </>
    );
}

export default function OrbitScene({ fallback, ...props }: SceneProps & { fallback: ReactNode }) {
    return (
        <Canvas
            flat
            dpr={[1, 2]}
            frameloop="demand"
            camera={{ fov: FOV, position: [0, 0, CAMERA_Z], near: 0.5, far: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
            style={{ touchAction: 'pan-y' }}
            fallback={fallback}
        >
            <Orbit {...props} />
        </Canvas>
    );
}
