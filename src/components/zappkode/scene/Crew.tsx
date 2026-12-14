import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { AdditiveBlending, MathUtils, Vector3, type Group, type MeshBasicMaterial } from 'three';
import { paints, useStage } from './stage';

// The robot crew: two drones that hover over whatever is being built.

// where the work is in each build step
const SITES: [number, number, number][] = [
    [0.6, 3.6, 2.6], [-0.5, 3.0, -0.6], [-0.65, 6.9, -0.6], [-4.9, 8.6, -0.4], [5.0, 7.4, -0.8], [-0.55, 6.3, 0.85],
];

function Drone({ side }: { side: 1 | -1 }) {
    const stage = useStage();
    const body = useRef<Group>(null);
    const rotors = useRef<Group>(null);
    const beam = useRef<MeshBasicMaterial>(null);
    const goal = useRef(new Vector3());

    useFrame(({ clock }, delta) => {
        const node = body.current;
        if (!node) return;
        const { built, still } = stage.current;
        const step = Math.min(5, Math.floor(built));
        const progress = built - step;
        const working = built < 6 && progress > 0.02 && progress < 0.98;
        const time = clock.elapsedTime;
        if (built > 6.02) {
            // the job is done: the two circle the roof
            const angle = time * 0.45 + (side > 0 ? 0 : Math.PI);
            goal.current.set(Math.cos(angle) * 5.2 - 0.4, 9.1 + Math.sin(time * 1.3 + side) * 0.25, Math.sin(angle) * 3 - 0.5);
        } else {
            const [x, y, z] = SITES[step];
            goal.current.set(x + side * 1.55, y + 1.55 + Math.sin(time * 2.2 + side) * 0.12, z + 0.5);
        }
        const ease = still ? 1 : 1 - Math.exp(-delta * 4);
        const before = node.position.x;
        node.position.lerp(goal.current, ease);
        node.rotation.z = MathUtils.clamp((before - node.position.x) * 1.6, -0.45, 0.45); // banks into the move
        node.visible = !still;
        rotors.current?.children.forEach((rotor) => { rotor.rotation.y += delta * 40; });
        if (beam.current) beam.current.opacity = MathUtils.lerp(beam.current.opacity, working ? 0.3 : 0, ease);
    });

    return (
        <group ref={body} position={[side * 9, 11, 2]} scale={0.85}>
            <RoundedBox args={[0.72, 0.28, 0.5]} radius={0.12}>
                <meshStandardMaterial color="#f97316" roughness={0.35} metalness={0.3} />
            </RoundedBox>
            <mesh position={[0, -0.02, 0.27]}>
                <sphereGeometry args={[0.1, 16, 16]} />
                <meshBasicMaterial color="#67e8f9" toneMapped={false} />
            </mesh>
            {[[-0.55, -0.38], [0.55, -0.38], [-0.55, 0.38], [0.55, 0.38]].map(([x, z]) => (
                <mesh key={`${x}${z}`} position={[x / 2, 0.05, z / 2]} rotation={[0, -Math.atan2(z, x), 0]} material={paints.iron}>
                    <boxGeometry args={[0.62, 0.05, 0.06]} />
                </mesh>
            ))}
            <group ref={rotors}>
                {[[-0.55, -0.38], [0.55, -0.38], [-0.55, 0.38], [0.55, 0.38]].map(([x, z]) => (
                    <group key={`${x}${z}`} position={[x, 0.14, z]}>
                        <mesh><boxGeometry args={[0.6, 0.015, 0.06]} /><meshBasicMaterial color="#e2e8f0" transparent opacity={0.85} /></mesh>
                        <mesh><cylinderGeometry args={[0.31, 0.31, 0.01, 24]} /><meshBasicMaterial color="#bae6fd" transparent opacity={0.14} depthWrite={false} /></mesh>
                    </group>
                ))}
            </group>
            {/* the lifting beam */}
            <mesh position={[-side * 0.55, -1.05, 0]} rotation={[0, 0, -side * 0.55]}>
                <cylinderGeometry args={[0.07, 0.62, 2, 24, 1, true]} />
                <meshBasicMaterial ref={beam} color="#38bdf8" transparent opacity={0} depthWrite={false} blending={AdditiveBlending} side={2} />
            </mesh>
        </group>
    );
}

export default function Crew() {
    return (
        <>
            <Drone side={1} />
            <Drone side={-1} />
        </>
    );
}
