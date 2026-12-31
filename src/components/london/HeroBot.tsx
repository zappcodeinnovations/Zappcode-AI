import { useEffect, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MathUtils, type Group, type Mesh } from 'three';

const INK = '#0F172A';
const CYAN = '#38BDF8';

/** The robot from our contact page, built in 3D. It turns to watch the cursor. */
function Robot({ still }: { still: boolean }) {
  const canvas = useThree((s) => s.gl.domElement);
  const aim = useRef({ x: 0, y: 0 });
  const time = useRef(0);
  const all = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const lamp = useRef<Mesh>(null);

  useEffect(() => {
    if (still) return;
    const look = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      aim.current = {
        x: MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1),
        y: MathUtils.clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1),
      };
    };
    window.addEventListener('pointermove', look, { passive: true });
    return () => window.removeEventListener('pointermove', look);
  }, [canvas, still]);

  useFrame((_, delta) => {
    if (still || !all.current || !head.current || !eyes.current || !lamp.current) return;
    time.current += delta;
    const { x, y } = aim.current;
    const ease = (from: number, to: number) => MathUtils.damp(from, to, 6, delta);
    head.current.rotation.y = ease(head.current.rotation.y, x * 0.6);
    head.current.rotation.x = ease(head.current.rotation.x, y * 0.4);
    all.current.rotation.y = ease(all.current.rotation.y, x * 0.25);
    all.current.position.x = ease(all.current.position.x, x * 0.25);
    all.current.position.y = 0.1 + Math.sin(time.current * 1.6) * 0.05;
    eyes.current.position.x = ease(eyes.current.position.x, x * 0.1);
    eyes.current.position.y = ease(eyes.current.position.y, -y * 0.07);
    lamp.current.scale.setScalar(1 + Math.sin(time.current * 3) * 0.12);
  });

  return (
    <group ref={all} position={[0, 0.1, 0]}>
      <group ref={head}>
        <RoundedBox args={[2.2, 1.65, 1.5]} radius={0.62} smoothness={8}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.15} />
        </RoundedBox>
        <RoundedBox args={[1.72, 1.02, 0.5]} radius={0.24} smoothness={8} position={[0, -0.02, 0.56]}>
          <meshStandardMaterial color={INK} roughness={0.15} metalness={0.45} />
        </RoundedBox>
        <group ref={eyes}>
          {[-0.34, 0.34].map((x) => (
            <mesh key={x} position={[x, 0.1, 0.82]}>
              <capsuleGeometry args={[0.11, 0.14, 8, 16]} />
              <meshBasicMaterial color={CYAN} toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[0, -0.2, 0.83]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.16, 0.035, 10, 32, Math.PI]} />
            <meshBasicMaterial color={CYAN} toneMapped={false} />
          </mesh>
        </group>
        {[-1.14, 1.14].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 0.2, 32]} />
            <meshStandardMaterial color="#2563EB" roughness={0.3} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 1, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.4, 12]} />
          <meshStandardMaterial color={INK} />
        </mesh>
        <mesh ref={lamp} position={[0, 1.27, 0]}>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color="#F97316" emissive="#F97316" emissiveIntensity={0.7} />
        </mesh>
      </group>
      <mesh position={[0, -0.95, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.26, 24]} />
        <meshStandardMaterial color={INK} roughness={0.4} />
      </mesh>
      <RoundedBox args={[1.35, 0.6, 0.95]} radius={0.28} smoothness={6} position={[0, -1.36, 0]}>
        <meshStandardMaterial color="#2563EB" roughness={0.3} metalness={0.3} />
      </RoundedBox>
    </group>
  );
}

export default function HeroBot({ active, still }: { active: boolean; still: boolean }) {
  return (
    <Canvas camera={{ position: [0, 0, 6.5], fov: 32 }} dpr={[1, 2]} frameloop={active && !still ? 'always' : 'demand'}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[-3, 4, 5]} intensity={1.8} />
      <directionalLight position={[4, -1, 2]} intensity={1.2} color="#7DD3FC" />
      <Robot still={still} />
    </Canvas>
  );
}
