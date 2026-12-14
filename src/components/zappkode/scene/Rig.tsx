import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import { Color, MathUtils, PerspectiveCamera, type DirectionalLight, type Group, type HemisphereLight, type PointLight } from 'three';
import { clamp, paints, smooth, useStage } from './stage';

// Drives the build from the scroll position, then points the camera and the lights.

// The banner shows the whole office (`intro` puts it together as the page opens). The first part of
// the scroll to "What we do" takes it down to the gate, and each section then adds its piece again.
const TEARDOWN = 0.45;
function buildAt(intro: number, scroll: number) {
    if (scroll >= 1) return 1 + scroll;
    if (scroll < TEARDOWN) return MathUtils.lerp(6 * intro, 1, smooth(scroll / TEARDOWN));
    return 1 + (scroll - TEARDOWN) / (1 - TEARDOWN);
}

// The camera for each section: angle round the building (degrees), height, distance, height looked at.
// Text is on the left for even sections and on the right for odd ones, so the building takes the other side.
const SHOTS = [
    { turn: -13, height: 3.6, distance: 0.98, look: 4.2 }, // About: the banner
    { turn: 22, height: 3.2, distance: 0.95, look: 3.2 },  // What we do: the porch, close
    { turn: -28, height: 7.6, distance: 0.94, look: 4.8 }, // Services: over the roof
    { turn: 27, height: 5.0, distance: 1.04, look: 4.7 },  // Training
    { turn: -30, height: 4.4, distance: 1.04, look: 4.0 }, // Careers: the garden
    { turn: 10, height: 5.3, distance: 0.8, look: 4.9 },   // Location: the signboard
    { turn: 0, height: 3.3, distance: 1.0, look: 4.2 },    // Contact: the whole office, lit
];

const dayLight = new Color('#ffbe73');
const nightLight = new Color('#8aa4ff');
const daySky = new Color('#bfd8ff');
const nightSky = new Color('#31408c');

export default function Rig({ night: nightSkyRef }: { night: RefObject<HTMLDivElement | null> }) {
    const stageRef = useStage();
    const sun = useRef<DirectionalLight>(null);
    const fill = useRef<DirectionalLight>(null);
    const sky = useRef<HemisphereLight>(null);
    const porch = useRef<PointLight>(null);
    const front = useRef<PointLight>(null);
    const stars = useRef<Group>(null);
    const frames = useRef(0);
    const shadowed = useRef(-1);
    const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });

    useEffect(() => {
        const move = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;
            pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
            pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => window.removeEventListener('pointermove', move);
    }, []);

    useFrame(({ camera, size, clock, gl }, delta) => {
        const s = stageRef.current;
        const step = Math.min(delta, 0.05); // a paused tab must not jump
        s.intro = s.still ? 1 : Math.min(1, s.intro + step / 2.6);
        s.scroll = s.still ? s.target : MathUtils.damp(s.scroll, s.target, 6, step);
        if (Math.abs(s.scroll - s.target) < 0.001) s.scroll = s.target;
        s.built = buildAt(s.intro, s.scroll);
        // shadows are the costly part: redraw them while something is being built, now and then otherwise
        gl.shadowMap.autoUpdate = false;
        frames.current += 1;
        if (Math.abs(s.built - shadowed.current) > 0.004 || frames.current % 45 === 0) {
            shadowed.current = s.built;
            gl.shadowMap.needsUpdate = true;
        }
        s.night = smooth(clamp(s.built - 6));

        // camera between the two nearest shots
        const i = Math.min(SHOTS.length - 2, Math.floor(s.scroll));
        const t = smooth(clamp(s.scroll - i));
        const a = SHOTS[i];
        const b = SHOTS[i + 1];
        const mix = (key: keyof typeof a) => MathUtils.lerp(a[key], b[key], t);

        const p = pointer.current;
        p.sx = MathUtils.damp(p.sx, s.still ? 0 : p.x, 2.5, step);
        p.sy = MathUtils.damp(p.sy, s.still ? 0 : p.y, 2.5, step);
        const drift = s.still ? 0 : Math.sin(clock.elapsedTime * 0.22) * 1.6;
        const turn = MathUtils.degToRad((s.still ? 0 : mix('turn')) + p.sx * 5 + drift);

        const lens = camera as PerspectiveCamera;
        const wide = size.width >= 1024;
        const aspect = size.width / size.height;
        // far enough for the whole compound to fit in the part of the screen beside the text
        const reach = 14.5 / (2 * Math.tan(MathUtils.degToRad(lens.fov / 2)) * aspect * (wide ? 0.58 : 1.04));
        const distance = Math.max(20, reach) * mix('distance');
        const look = mix('look');
        lens.position.set(Math.sin(turn) * distance, mix('height') - p.sy * 0.7, Math.cos(turn) * distance);
        lens.lookAt(0, look, 0);

        // slide the picture away from the text: left and right on a computer, upward on a phone
        const side = (n: number) => (n % 2 === 0 ? 1 : -1);
        const lean = MathUtils.lerp(side(i), side(i + 1), t);
        const x = wide ? -lean * size.width * 0.245 : 0;
        // on the banner the building sits a little lower, clear of the navbar
        const y = wide ? -size.height * MathUtils.lerp(0.075, 0.02, clamp(s.scroll)) : size.height * 0.17;
        lens.setViewOffset(size.width, size.height, x, y, size.width, size.height);

        const n = s.night;
        if (nightSkyRef.current) nightSkyRef.current.style.opacity = String(n);
        if (sun.current) {
            sun.current.intensity = MathUtils.lerp(4.3, 0.55, n);
            sun.current.color.lerpColors(dayLight, nightLight, n);
        }
        if (sky.current) {
            sky.current.intensity = MathUtils.lerp(1.9, 0.5, n);
            sky.current.color.lerpColors(daySky, nightSky, n);
        }
        if (fill.current) fill.current.intensity = MathUtils.lerp(1.5, 0.2, n);
        if (porch.current) porch.current.intensity = n * 14;
        if (front.current) front.current.intensity = n * 18;
        paints.glass.emissiveIntensity = n * 1.5;
        paints.bulb.emissiveIntensity = 0.2 + n * 2.4;
        if (stars.current) stars.current.visible = n > 0.35;
    }, -2);

    const shadows = typeof window !== 'undefined' && window.innerWidth >= 1024 ? 2048 : 1024;
    return (
        <>
            <hemisphereLight ref={sky} args={['#bfd8ff', '#a8663c', 1.9]} />
            <directionalLight ref={sun} position={[-10, 8, 11]} intensity={4.3} castShadow shadow-mapSize={[shadows, shadows]} shadow-bias={-0.0004}
                shadow-camera-left={-11} shadow-camera-right={11} shadow-camera-top={13} shadow-camera-bottom={-5} />
            <directionalLight ref={fill} position={[3, 5, 14]} intensity={1.5} color="#ffdcc0" />
            {/* a cool rim from behind, so the roof and palms stand out from the sky */}
            <directionalLight position={[8, 6, -9]} intensity={0.9} color="#5fa8ff" />
            <pointLight ref={porch} position={[-0.7, 2.7, 0.2]} color="#ffae52" distance={9} intensity={0} />
            <pointLight ref={front} position={[0, 5.2, 3.6]} color="#ffdcae" distance={11} intensity={0} />
            <Sparkles count={70} scale={[16, 9, 9]} position={[0, 4.5, 1]} size={3.2} speed={0.35} color="#ffd9a0" opacity={0.7} />
            <group ref={stars} visible={false}>
                <Stars radius={70} depth={25} count={1400} factor={3.2} fade speed={0.6} />
            </group>
        </>
    );
}
