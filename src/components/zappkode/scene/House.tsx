import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import { CylinderGeometry, ExtrudeGeometry, Matrix4, MeshStandardMaterial, Quaternion, Shape, SRGBColorSpace, Vector3, type Group, type InstancedMesh } from 'three';
import signImage from '../../../assets/zappkode/sign-flat.webp';
import Part from './Part';
import { paints, useStage } from './stage';

// The house behind the gate: porch and walls (step 1), eaves and tiled roof (step 2) and the
// ZappKode signboard (step 5). Sizes are read off the office photo.

type Vec = [number, number, number];

function Block({ size, at, material, r = 0 }: { size: Vec; at: Vec; material: MeshStandardMaterial; r?: number }) {
    return r ? (
        <RoundedBox args={size} radius={r} position={at} material={material} castShadow receiveShadow />
    ) : (
        <mesh position={at} material={material} castShadow receiveShadow>
            <boxGeometry args={size} />
        </mesh>
    );
}

export function Walls() {
    return (
        <>
            {/* the walls rise out of the ground */}
            <Part step={1} from={[0, -4, 0]}>
                <Block size={[7.9, 3.55, 0.2]} at={[-0.45, 1.78, -1.4]} material={paints.cream} />
                <Block size={[7.9, 0.35, 0.24]} at={[-0.45, 0.18, -1.4]} material={paints.creamShade} />
            </Part>
            <Part step={1} at={0.1} from={[0, -4, 0]}>
                <Block size={[0.2, 3.55, 3.3]} at={[-4.3, 1.78, -3.05]} material={paints.creamShade} />
            </Part>
            <Part step={1} at={0.16} from={[0, -4, 0]}>
                <Block size={[0.2, 3.55, 3.3]} at={[3.4, 1.78, -3.05]} material={paints.creamShade} />
                <Block size={[7.9, 3.55, 0.2]} at={[-0.45, 1.78, -4.6]} material={paints.creamShade} />
            </Part>

            {/* barred window */}
            <Part step={1} at={0.35} from={[0, 0, 4]} position={[-2.15, 2.15, -1.25]}>
                <Block size={[1.3, 1.4, 0.1]} at={[0, 0, 0]} material={paints.darkWood} />
                <Block size={[1.08, 1.18, 0.05]} at={[0, 0, 0.05]} material={paints.glass} />
                {[-0.36, -0.12, 0.12, 0.36].map((x) => <Block key={x} size={[0.035, 1.18, 0.04]} at={[x, 0, 0.1]} material={paints.iron} />)}
                {[-0.3, 0.05, 0.4].map((y) => <Block key={y} size={[1.08, 0.035, 0.04]} at={[0, y, 0.1]} material={paints.iron} />)}
            </Part>
            {/* door and the wooden panel beside it */}
            <Part step={1} at={0.45} from={[0, 0, 4]} position={[1.05, 1.35, -1.25]}>
                <Block size={[0.75, 2.7, 0.1]} at={[-0.45, 0, 0]} material={paints.wood} />
                <Block size={[1.05, 2.55, 0.08]} at={[0.55, -0.06, 0]} material={paints.darkWood} />
                <Block size={[0.82, 2.3, 0.05]} at={[0.55, -0.12, 0.05]} material={paints.glass} />
                <mesh position={[0.22, -0.1, 0.12]} material={paints.gold}><sphereGeometry args={[0.055, 12, 12]} /></mesh>
            </Part>
            {/* porch posts */}
            {[-3.85, 3.0].map((x, i) => (
                <Part key={x} step={1} at={0.6 + i * 0.12} position={[x, 0, 0.3]}>
                    <mesh position={[0, 1.78, 0]} material={paints.iron} castShadow>
                        <cylinderGeometry args={[0.15, 0.17, 3.55, 20]} />
                    </mesh>
                    <Block size={[0.45, 0.16, 0.45]} at={[0, 0.08, 0]} material={paints.creamShade} />
                </Part>
            ))}
            {/* bench */}
            <Part step={1} at={0.75} from={[-3, 0, 0]} position={[-2.2, 0, -0.55]}>
                <Block size={[1.8, 0.1, 0.55]} at={[0, 0.55, 0]} material={paints.wood} />
                <Block size={[1.8, 0.45, 0.08]} at={[0, 0.88, -0.24]} material={paints.wood} />
                {[-0.82, 0.82].map((x) => <Block key={x} size={[0.09, 0.55, 0.5]} at={[x, 0.28, 0]} material={paints.iron} />)}
            </Part>
            <Part step={1} at={0.9} position={[-0.75, 3.55, 0.1]}>
                <Lantern />
            </Part>
        </>
    );
}

/** The paper lantern that hangs in the porch. */
function Lantern() {
    const stage = useStage();
    const swing = useRef<Group>(null);
    useFrame(({ clock }) => {
        if (swing.current && !stage.current.still) swing.current.rotation.z = Math.sin(clock.elapsedTime * 1.4) * 0.07;
    });
    return (
        <group ref={swing}>
            <mesh position={[0, -0.22, 0]} material={paints.iron}><cylinderGeometry args={[0.012, 0.012, 0.45, 6]} /></mesh>
            <mesh position={[0, -0.6, 0]} scale={[1, 1.25, 1]}>
                <octahedronGeometry args={[0.24]} />
                <meshStandardMaterial color="#e4572e" emissive="#ff8a3d" emissiveIntensity={0.55} flatShading />
            </mesh>
            <mesh position={[0, -0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                <cylinderGeometry args={[0.235, 0.235, 0.09, 8]} />
                <meshStandardMaterial color="#1f8a4c" emissive="#1f8a4c" emissiveIntensity={0.4} />
            </mesh>
            {[-0.07, 0, 0.07].map((x) => (
                <mesh key={x} position={[x, -1.02, 0]}>
                    <boxGeometry args={[0.03, 0.28, 0.02]} />
                    <meshStandardMaterial color="#f5b700" />
                </mesh>
            ))}
        </group>
    );
}

// the four bands of the cornice, bottom to top: [y, height, width, depth, material]
const BANDS: [number, number, number, number, MeshStandardMaterial][] = [
    [3.65, 0.2, 8.5, 5.3, paints.cream],
    [3.85, 0.2, 8.4, 5.2, paints.red],
    [4.16, 0.42, 8.6, 5.3, paints.cream],
    [4.47, 0.2, 8.9, 5.55, paints.red],
];

const APEX = { x: -0.65, y: 7.15 };
const EAVE = { left: -3.85, right: 2.45, y: 4.55 };

/** A gable-shaped slab, `inset` smaller than the outer one all round. */
function gableGeometry(inset: number) {
    const shape = new Shape();
    shape.moveTo(EAVE.left + inset * 2, EAVE.y + inset * 0.3);
    shape.lineTo(EAVE.right - inset * 2, EAVE.y + inset * 0.3);
    shape.lineTo(APEX.x, APEX.y - inset);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
}

const tileGeometry = new CylinderGeometry(0.1, 0.128, 1, 9);
// white, so that each tile takes its own shade of clay
const tileClay = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 });

/** A row of tiles, drawn in one go. `place` says where tile i goes and fills in its turn. */
function TileRow({ count, length, place }: { count: number; length: number; place: (i: number, at: Vector3, turn: Quaternion) => void }) {
    const fill = (mesh: InstancedMesh | null) => {
        if (!mesh) return;
        const matrix = new Matrix4();
        const at = new Vector3();
        const turn = new Quaternion();
        for (let i = 0; i < count; i++) {
            place(i, at, turn);
            matrix.compose(at, turn, new Vector3(1, length, 1));
            mesh.setMatrixAt(i, matrix);
            mesh.setColorAt(i, (i % 3 === 0 ? paints.tileDark : paints.tile).color);
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    return <instancedMesh ref={fill} args={[tileGeometry, tileClay, count]} castShadow receiveShadow />;
}

const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);

/** Rows of round clay tiles covering a slope that runs from `low` up to `high`. */
function TiledSlope({ low, high, front, back, step, at }: {
    low: [number, number]; high: [number, number]; front: number; back: number; step: number; at: number;
}) {
    const dx = high[0] - low[0];
    const dy = high[1] - low[1];
    const length = Math.hypot(dx, dy);
    const rows = Math.max(3, Math.round(length / 0.42));
    const columns = Math.round((front - back) / 0.27);
    const angle = Math.atan2(dy, dx);
    return (
        <>
            {/* the boards under the tiles */}
            <Part step={step} at={at} from={[0, 3, 0]} position={[(low[0] + high[0]) / 2, (low[1] + high[1]) / 2 - 0.08, (front + back) / 2]} rotation={[0, 0, angle]}>
                <mesh material={paints.tileDark} castShadow receiveShadow><boxGeometry args={[length, 0.1, front - back - 0.06]} /></mesh>
            </Part>
            {Array.from({ length: rows }, (_, row) => {
                const t = (row + 0.5) / rows;
                return (
                    <Part key={row} step={step} at={at + (row / rows) * 0.35} from={[0, 3.5, 0]}
                        position={[low[0] + dx * t, low[1] + dy * t, 0]} rotation={[0, 0, angle]}>
                        <TileRow count={columns} length={length / rows + 0.09} place={(column, spot, turn) => {
                            spot.set(0, 0.05 + (column % 2) * 0.012, back + (column + 0.5) * ((front - back) / columns));
                            turn.setFromAxisAngle(Z, Math.PI / 2 - 0.09);
                        }} />
                    </Part>
                );
            })}
        </>
    );
}

/** A low roof that slopes toward the front, either side of the gable. */
function FrontSlope({ from, to, step, at }: { from: number; to: number; step: number; at: number }) {
    const columns = Math.round((to - from) / 0.25);
    return (
        <>
            <Part step={step} at={at} from={[0, 3, 0]} position={[(from + to) / 2, 4.93, -0.14]} rotation={[0.59, 0, 0]}>
                <mesh material={paints.tileDark} castShadow receiveShadow><boxGeometry args={[to - from, 0.08, 1.75]} /></mesh>
            </Part>
            {[0, 1, 2, 3].map((row) => (
                <Part key={row} step={step} at={at + row * 0.08} from={[0, 3, 2]} position={[0, 4.68 + row * 0.24, 0.45 - row * 0.36]}>
                    <TileRow count={columns} length={0.5} place={(i, spot, turn) => {
                        spot.set(from + (i + 0.5) * ((to - from) / columns), 0, 0);
                        turn.setFromAxisAngle(X, -0.98);
                    }} />
                </Part>
            ))}
        </>
    );
}

export function Roof() {
    const gables = useMemo(() => [0, 0.2, 0.34, 0.5].map(gableGeometry), []);
    const rise = Math.atan2(APEX.y - EAVE.y, APEX.x - EAVE.left);
    const fall = Math.atan2(APEX.y - EAVE.y, EAVE.right - APEX.x);
    return (
        <>
            {BANDS.map(([y, height, width, depth, material], i) => (
                <Part key={y} step={2} at={i * 0.07} from={[i % 2 ? 9 : -9, 0, 0]}>
                    <Block size={[width, height, depth]} at={[-0.45, y, -2.1]} material={material} />
                </Part>
            ))}

            {/* the front gable: cream and red frames set one inside another */}
            {[paints.red, paints.cream, paints.red, paints.creamShade].map((material, i) => (
                <Part key={i} step={2} at={0.3 + i * 0.08} from={[0, 2.5 + i, 3]}>
                    <mesh geometry={gables[i]} position={[0, 0, 0.1 + i * 0.045]} material={material} castShadow receiveShadow />
                </Part>
            ))}

            <TiledSlope low={[EAVE.left - 0.2, EAVE.y]} high={[APEX.x, APEX.y + 0.06]} front={0.38} back={-4.4} step={2} at={0.45} />
            <TiledSlope low={[EAVE.right + 0.2, EAVE.y]} high={[APEX.x, APEX.y + 0.06]} front={0.38} back={-4.4} step={2} at={0.5} />
            <FrontSlope from={-4.9} to={-3.55} step={2} at={0.6} />
            <FrontSlope from={2.2} to={3.95} step={2} at={0.65} />

            {/* red coping along the two sides of the gable, and the ridge */}
            <Part step={2} at={0.85} from={[-4, 4, 0]}>
                <mesh position={[(EAVE.left + APEX.x) / 2, (EAVE.y + APEX.y) / 2 + 0.12, 0.42]} rotation={[0, 0, rise]} material={paints.red} castShadow>
                    <boxGeometry args={[Math.hypot(APEX.x - EAVE.left, APEX.y - EAVE.y) + 0.3, 0.2, 0.28]} />
                </mesh>
            </Part>
            <Part step={2} at={0.9} from={[4, 4, 0]}>
                <mesh position={[(EAVE.right + APEX.x) / 2, (EAVE.y + APEX.y) / 2 + 0.12, 0.42]} rotation={[0, 0, -fall]} material={paints.red} castShadow>
                    <boxGeometry args={[Math.hypot(EAVE.right - APEX.x, APEX.y - EAVE.y) + 0.3, 0.2, 0.28]} />
                </mesh>
            </Part>
            <Part step={2} at={1} from={[0, 3, 0]}>
                <mesh position={[APEX.x, APEX.y + 0.18, -2]} rotation={[Math.PI / 2, 0, 0]} material={paints.tileDark}>
                    <cylinderGeometry args={[0.14, 0.14, 4.9, 12]} />
                </mesh>
            </Part>
        </>
    );
}

/** The real signboard, lowered into place. It lights up in the evening. */
export function Signboard() {
    const stage = useStage();
    const face = useRef<MeshStandardMaterial>(null);
    const texture = useTexture(signImage, (map) => {
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = 16;
    });
    useFrame(() => {
        if (face.current) face.current.emissiveIntensity = 0.06 + stage.current.night * 0.55;
    });
    return (
        <Part step={5} from={[0, 6, 2]} spin={-0.9} position={[-0.55, 5.6, 0.85]}>
            <mesh castShadow material={paints.steel}>
                <boxGeometry args={[5.12, 2.02, 0.1]} />
            </mesh>
            <mesh position={[0, 0, 0.056]}>
                <planeGeometry args={[5, 1.915]} />
                <meshStandardMaterial ref={face} map={texture} emissiveMap={texture} emissive="#ffffff" roughness={0.55} />
            </mesh>
            {[-1.9, 1.9].map((x) => (
                <mesh key={x} position={[x, -1.15, -0.1]} material={paints.iron}>
                    <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
                </mesh>
            ))}
        </Part>
    );
}
