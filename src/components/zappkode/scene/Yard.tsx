import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CatmullRomCurve3, Euler, Matrix4, PlaneGeometry, Quaternion, TubeGeometry, Vector3, type Group, type InstancedMesh, type MeshStandardMaterial } from 'three';
import Part from './Part';
import { canvasTexture, frondGeometry, paints, useStage } from './stage';

// Everything in front of and around the house: the ground, the gate with its pillars and
// scooters (step 0), the palms (steps 3 and 4) and the garden (step 4).

const GATE_Z = 2.6;
const GATE_CENTRE = 0.6;

/** Height of the gate's arched top at x. */
function arch(x: number) {
    const near = Math.max(0, 1 - Math.abs(x - GATE_CENTRE) / 2.9);
    return 2.25 + 1.5 * near ** 1.5;
}

function Rail({ from, to, drop, step, at }: { from: number; to: number; drop: number; step: number; at: number }) {
    const geometry = useMemo(() => {
        const points = Array.from({ length: 24 }, (_, i) => {
            const x = from + ((to - from) * i) / 23;
            return new Vector3(x, arch(x) - drop, 0);
        });
        return new TubeGeometry(new CatmullRomCurve3(points), 48, 0.045, 8);
    }, [from, to, drop]);
    return (
        <Part step={step} at={at} from={[0, 4, 3]}>
            <mesh geometry={geometry} position={[0, 0, GATE_Z]} material={paints.iron} castShadow />
        </Part>
    );
}

function Gate() {
    const bars = Array.from({ length: 36 }, (_, i) => -3.55 + i * 0.2);
    return (
        <>
            {bars.map((x, i) => (
                <Part key={i} step={0} at={Math.abs(x - GATE_CENTRE) / 7} from={[0, 5, 0]} position={[x, 0, GATE_Z]}>
                    <mesh position={[0, arch(x) / 2 + 0.1, 0]} material={paints.iron} castShadow>
                        <cylinderGeometry args={[0.024, 0.024, arch(x) - 0.2, 6]} />
                    </mesh>
                    <mesh position={[0, arch(x) + 0.1, 0]} material={paints.iron}>
                        <coneGeometry args={[0.055, 0.22, 4]} />
                    </mesh>
                </Part>
            ))}
            <Rail from={-3.6} to={GATE_CENTRE - 0.06} drop={0.22} step={0} at={0.55} />
            <Rail from={GATE_CENTRE + 0.06} to={3.5} drop={0.22} step={0} at={0.6} />
            <Rail from={-2.1} to={GATE_CENTRE - 0.06} drop={0.68} step={0} at={0.66} />
            <Rail from={GATE_CENTRE + 0.06} to={3.3} drop={0.68} step={0} at={0.7} />
            {/* rings between the two arched rails */}
            {[-1.4, -0.95, -0.5, -0.05, 1.25, 1.7, 2.15, 2.6].map((x, i) => (
                <Part key={x} step={0} at={0.75 + i * 0.02} grow position={[x, arch(x) - 0.45, GATE_Z]}>
                    <mesh material={paints.iron}><torusGeometry args={[0.13, 0.025, 8, 24]} /></mesh>
                </Part>
            ))}
            <Part step={0} at={0.5} from={[0, -3, 0]} position={[0, 0, GATE_Z]}>
                {[0.25, 1.65].map((y) => (
                    <mesh key={y} position={[-0.05, y, 0.02]} material={paints.iron} castShadow><boxGeometry args={[7.2, 0.09, 0.09]} /></mesh>
                ))}
                {[-3.62, GATE_CENTRE - 0.07, GATE_CENTRE + 0.07, 3.55].map((x, i) => (
                    <mesh key={x} position={[x, i === 1 || i === 2 ? 1.9 : 1.1, 0]} material={paints.iron} castShadow>
                        <boxGeometry args={[0.1, i === 1 || i === 2 ? 3.8 : 2.2, 0.1]} />
                    </mesh>
                ))}
                {/* criss-cross lattice along the bottom */}
                {Array.from({ length: 17 }, (_, i) => -3.3 + i * 0.42).flatMap((x) => [1, -1].map((turn) => (
                    <mesh key={`${x}${turn}`} position={[x, 0.95, 0]} rotation={[0, 0, turn * 0.42]} material={paints.iron}>
                        <boxGeometry args={[0.035, 1.55, 0.03]} />
                    </mesh>
                )))}
            </Part>
            {/* mailbox */}
            <Part step={0} at={0.85} from={[0, 0, 4]} position={[1.45, 2.0, GATE_Z + 0.12]}>
                <RoundedBox args={[0.6, 0.78, 0.22]} radius={0.04} material={paints.board} castShadow />
                <mesh position={[0, 0.18, 0.13]} material={paints.steel}><boxGeometry args={[0.3, 0.06, 0.03]} /></mesh>
            </Part>
        </>
    );
}

function Pillar({ x, at }: { x: number; at: number }) {
    return (
        <Part step={0} at={at} from={[0, 6, 0]} spin={0.8} position={[x, 0, GATE_Z]}>
            <mesh position={[0, 0.2, 0]} material={paints.creamShade} castShadow receiveShadow><boxGeometry args={[1.1, 0.4, 1.1]} /></mesh>
            <mesh position={[0, 1.55, 0]} material={paints.cream} castShadow receiveShadow><boxGeometry args={[0.92, 2.35, 0.92]} /></mesh>
            <mesh position={[0, 2.82, 0]} material={paints.cream} castShadow><boxGeometry args={[1.14, 0.2, 1.14]} /></mesh>
            <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]} material={paints.tile} castShadow>
                <cylinderGeometry args={[0.12, 0.86, 0.56, 4]} />
            </mesh>
            <mesh position={[0, 3.58, 0]} material={paints.steel}><sphereGeometry args={[0.12, 20, 20]} /></mesh>
            <mesh position={[0, 3.04, 0.6]} material={paints.bulb}><sphereGeometry args={[0.09, 16, 16]} /></mesh>
        </Part>
    );
}

function Scooter({ position, turn, at }: { position: [number, number, number]; turn: number; at: number }) {
    return (
        <Part step={0} at={at} from={[turn > 0 ? 7 : -7, 0, 3]} position={position} rotation={[0, turn, 0]}>
            {[-0.55, 0.6].map((x) => (
                <mesh key={x} position={[x, 0.27, 0]} material={paints.tyre} castShadow><torusGeometry args={[0.2, 0.09, 12, 24]} /></mesh>
            ))}
            <RoundedBox args={[0.8, 0.42, 0.42]} radius={0.18} position={[-0.3, 0.6, 0]} material={paints.scooter} castShadow />
            <RoundedBox args={[0.55, 0.12, 0.34]} radius={0.05} position={[-0.35, 0.86, 0]} material={paints.tyre} />
            <RoundedBox args={[0.28, 0.95, 0.44]} radius={0.12} position={[0.5, 0.82, 0]} rotation={[0, 0, 0.28]} material={paints.scooter} castShadow />
            <RoundedBox args={[0.6, 0.1, 0.36]} radius={0.04} position={[0.12, 0.38, 0]} material={paints.scooter} />
            <mesh position={[0.62, 1.34, 0]} material={paints.scooter}><sphereGeometry args={[0.17, 16, 16]} /></mesh>
            <mesh position={[0.76, 1.34, 0]} material={paints.bulb}><sphereGeometry args={[0.08, 12, 12]} /></mesh>
            <mesh position={[0.52, 1.36, 0]} rotation={[Math.PI / 2, 0, 0]} material={paints.iron}><cylinderGeometry args={[0.025, 0.025, 0.75, 8]} /></mesh>
            {[-0.36, 0.36].map((z) => (
                <group key={z} position={[0.49, 1.48, z]}>
                    <mesh material={paints.iron}><cylinderGeometry args={[0.018, 0.018, 0.24, 6]} /></mesh>
                    <mesh position={[0, 0.16, 0]} scale={[0.6, 1, 1.3]} material={paints.steel}><sphereGeometry args={[0.075, 12, 12]} /></mesh>
                </group>
            ))}
        </Part>
    );
}

/** The tall dark board that stands at the left of the gate. */
function Standee() {
    return (
        <Part step={0} at={0.3} from={[-6, 0, 0]} position={[-5.15, 2.45, 2.9]} rotation={[0, 0.25, -0.02]}>
            <mesh material={paints.gold} castShadow><boxGeometry args={[0.72, 4.9, 0.08]} /></mesh>
            <mesh position={[0, 0, 0.05]} material={paints.board}><boxGeometry args={[0.6, 4.78, 0.03]} /></mesh>
        </Part>
    );
}

function Palm({ base, crown, step }: { base: [number, number, number]; crown: [number, number, number]; step: number }) {
    const stage = useStage();
    const head = useRef<Group>(null);
    const frond = useMemo(() => frondGeometry(), []);
    const segments = useMemo(() => {
        // a gently bowed trunk, cut into short rings that stack one after another
        const curve = new CatmullRomCurve3([
            new Vector3(...base),
            new Vector3((base[0] + crown[0]) / 2 + (base[0] - crown[0]) * 0.22, crown[1] * 0.52, base[2]),
            new Vector3(...crown),
        ]);
        const count = 24;
        return Array.from({ length: count }, (_, i) => {
            const a = curve.getPoint(i / count);
            const b = curve.getPoint((i + 1) / count);
            const rotation = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()));
            return {
                position: a.clone().add(b).multiplyScalar(0.5).toArray() as [number, number, number],
                rotation: [rotation.x, rotation.y, rotation.z] as [number, number, number],
                length: a.distanceTo(b) * 1.04,
                width: 0.27 - (i / count) * 0.11,
                at: (i / count) * 0.55,
            };
        });
    }, [base, crown]);

    useFrame(({ clock }) => {
        if (!head.current || stage.current.still) return;
        head.current.rotation.z = Math.sin(clock.elapsedTime * 0.9 + base[0]) * 0.035;
        head.current.rotation.x = Math.cos(clock.elapsedTime * 0.7 + base[0]) * 0.025;
    });

    return (
        <>
            {segments.map((s, i) => (
                <Part key={i} step={step} at={s.at} grow position={s.position}>
                    <mesh rotation={s.rotation} material={i % 2 ? paints.trunk : paints.trunkDark} castShadow>
                        <cylinderGeometry args={[s.width * 0.86, s.width, s.length, 10]} />
                    </mesh>
                </Part>
            ))}
            <group position={crown}>
                <group ref={head}>
                    {Array.from({ length: 13 }, (_, i) => (
                        <Part key={i} step={step} at={0.6 + i * 0.03} grow spin={1.6} rotation={[0, (i / 13) * Math.PI * 2, 0.18 + (i % 3) * 0.24]}>
                            <mesh geometry={frond} material={paints.frond} castShadow />
                        </Part>
                    ))}
                    {[0, 2.1, 4.2].map((a) => (
                        <Part key={a} step={step} at={0.95} grow position={[Math.cos(a) * 0.16, -0.18, Math.sin(a) * 0.16]}>
                            <mesh material={paints.wood}><sphereGeometry args={[0.15, 14, 14]} /></mesh>
                        </Part>
                    ))}
                </group>
            </group>
        </>
    );
}

const leafShape = new PlaneGeometry(0.26, 0.17);

/** A rounded mass of small leaves. */
function Foliage({ radius, count, material, seed }: { radius: [number, number, number]; count: number; material: MeshStandardMaterial; seed: number }) {
    // placed once, when the mesh appears
    const fill = (mesh: InstancedMesh | null) => {
        if (!mesh) return;
        let n = seed;
        const random = () => ((n = (n * 16807) % 2147483647) / 2147483647);
        const matrix = new Matrix4();
        const turn = new Quaternion();
        for (let i = 0; i < count; i++) {
            const u = random() * Math.PI * 2;
            const v = Math.acos(2 * random() - 1);
            const r = 0.55 + random() * 0.45;
            const at = new Vector3(Math.sin(v) * Math.cos(u) * radius[0] * r, Math.cos(v) * radius[1] * r, Math.sin(v) * Math.sin(u) * radius[2] * r);
            turn.setFromEuler(new Euler(random() * 3, random() * 3, random() * 3));
            matrix.compose(at, turn, new Vector3(1, 1, 1).multiplyScalar(0.7 + random() * 0.8));
            mesh.setMatrixAt(i, matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
    };
    return <instancedMesh ref={fill} args={[leafShape, material, count]} castShadow />;
}

function Garden() {
    return (
        <>
            <Part step={3} at={0.35} grow position={[-4.9, 5.3, -4]}>
                <Foliage radius={[1.7, 1.9, 1.2]} count={900} material={paints.leafA} seed={11} />
            </Part>
            <Part step={3} at={0.55} grow position={[-5.6, 3.2, -3]}>
                <Foliage radius={[1.3, 1.6, 1.1]} count={500} material={paints.leafB} seed={23} />
            </Part>
            <Part step={4} at={0.3} grow position={[5.3, 3.0, -2.6]}>
                <Foliage radius={[1.8, 1.7, 1.3]} count={900} material={paints.leafB} seed={37} />
            </Part>
            <Part step={4} at={0.5} grow position={[5.8, 4.3, -3.6]}>
                <Foliage radius={[1.4, 1.5, 1.1]} count={600} material={paints.leafA} seed={41} />
            </Part>
            {/* green cloth screen on the right */}
            <Part step={4} at={0.15} from={[6, 0, 0]} position={[5.6, 1.25, 0.2]} rotation={[0, -0.32, 0]}>
                <mesh material={paints.cloth} castShadow receiveShadow><boxGeometry args={[3, 2.4, 0.06]} /></mesh>
                {[-1.4, 0, 1.4].map((x) => (
                    <mesh key={x} position={[x, 0.1, 0.06]} material={paints.iron}><cylinderGeometry args={[0.035, 0.035, 2.7, 8]} /></mesh>
                ))}
            </Part>
            {/* potted plants by the porch */}
            {([[1.9, 0.9, 0.75], [2.75, 1.3, 0.55], [-3.3, 0.7, 0.45]] as const).map(([x, z, size], i) => (
                <Part key={x} step={4} at={0.65 + i * 0.1} grow position={[x, 0, z]}>
                    <mesh position={[0, size * 0.4, 0]} material={paints.tile} castShadow><cylinderGeometry args={[size * 0.55, size * 0.38, size * 0.8, 18]} /></mesh>
                    <group position={[0, size * 1.35, 0]}>
                        <Foliage radius={[size * 0.8, size * 0.9, size * 0.8]} count={160} material={i % 2 ? paints.leafA : paints.leafB} seed={53 + i} />
                    </group>
                </Part>
            ))}
        </>
    );
}

function Ground() {
    const [earth, paving] = useMemo(() => [
        // the plot fades out at the rim so it melts into the sky behind the canvas
        canvasTexture(512, (c, s) => {
            const fade = c.createRadialGradient(s / 2, s / 2, s * 0.14, s / 2, s / 2, s / 2);
            fade.addColorStop(0, 'rgba(142,96,70,1)');
            fade.addColorStop(0.55, 'rgba(120,76,70,0.9)');
            fade.addColorStop(1, 'rgba(120,70,80,0)');
            c.fillStyle = fade;
            c.fillRect(0, 0, s, s);
        }),
        canvasTexture(256, (c, s) => {
            c.fillStyle = '#6e3526';
            c.fillRect(0, 0, s, s);
            for (let y = 0; y < 8; y++) {
                for (let x = 0; x < 8; x++) {
                    c.fillStyle = (x + y) % 2 ? '#b8694a' : '#a85a3e';
                    c.fillRect(x * 32 + 1.5 + (y % 2) * 16, y * 32 + 1.5, 29, 29);
                }
            }
        }, 3),
    ], []);
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
                <circleGeometry args={[19, 64]} />
                <meshStandardMaterial map={earth} transparent roughness={1} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.3, 0.01, 0.3]} receiveShadow>
                <planeGeometry args={[9.2, 4.6]} />
                <meshStandardMaterial map={paving} roughness={0.9} />
            </mesh>
        </>
    );
}

export default function Yard() {
    return (
        <>
            <Ground />
            <Pillar x={-4.35} at={0} />
            <Pillar x={4.25} at={0.08} />
            <Gate />
            <Standee />
            <Scooter position={[2.6, 0, 3.7]} turn={-1.15} at={0.6} />
            <Scooter position={[5.1, 0, 3.1]} turn={-2.0} at={0.75} />
            <Scooter position={[-4.9, 0, 4.1]} turn={0.35} at={0.9} />
            <Palm step={3} base={[-6.4, 0, -0.8]} crown={[-5.0, 8.8, -0.4]} />
            <Palm step={4} base={[6.7, 0, -1.2]} crown={[5.1, 7.5, -0.8]} />
            <Garden />
        </>
    );
}
