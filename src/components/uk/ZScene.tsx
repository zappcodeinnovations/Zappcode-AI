import { useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// The Zappcode Z as one strip of smoked chrome, folded twice, with translucent amber edges. A warm light
// from the right shows its thickness and throws its shadow onto the black behind it.
//
// On load the Z turns a few degrees out of shadow into the light and settles; then a narrow reflection runs
// down the folded diagonal's edge, from the logo's orange through magenta and violet to cyan. After that
// nothing moves, so nothing is drawn: `onSettled` tells the page to stop the render loop.
//
// The strip is three flat pieces stacked a little apart, as the folds lay them: top over diagonal over bottom.
// Its outline is the one the CSS Z used (assets/uk-hero/z-source.svg): 3.51 wide, 4.07 tall, 0.955 strip.

const WIDE = 3.5135;
const TALL = 4.07;
const STRIP = 0.955;
const DEPTH = 0.13; // the strip's thickness
const STEP = 0.07; // the gap between folded layers

// Corners in drawing order, measured from the top left, downwards.
const PIECES = {
    top: [[0, 0], [3.12, 0], [WIDE, STRIP], [0, STRIP]],
    diagonal: [[3.12, 0], [WIDE, STRIP], [0.3935, TALL], [0, 3.12]],
    bottom: [[0, 3.115], [WIDE, 3.115], [WIDE, TALL], [0.3935, TALL]],
} as const;

/** Timings, in seconds. */
const TURN = 1.5; // out of shadow, into the light
const SWEEP_START = 1.55;
const SWEEP = 1.1;
const SETTLED = SWEEP_START + SWEEP + 0.1;

const ORANGE = new THREE.Color('#f98610');
const SWEEP_COLOURS = ['#f98610', '#f42388', '#b40ae3', '#13c8ea'].map((c) => new THREE.Color(c));

/**
 * The studio the chrome reflects: black, with a tall narrow strip light front left (the line that crosses the
 * faces as the Z turns), a broad warm box on the right, and two small strips in the logo's magenta and cyan.
 * Values above 1 are brighter than white, as studio lights are.
 */
function studio() {
    const room = new THREE.Scene();
    const light = (size: [number, number, number], at: [number, number, number], colour: string, strength: number) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(strength) }));
        box.position.set(...at);
        box.lookAt(0, 0, 0);
        room.add(box);
    };
    light([0.35, 14, 0.1], [-4.8, 0, 6.2], '#fff1de', 4);
    light([5, 8, 0.1], [7, 0.5, 2], '#ff9a3c', 1.6);
    light([3, 0.25, 0.1], [-5, 4.5, 3], '#f42388', 3);
    light([2.5, 0.25, 0.1], [-2, -5.5, 4], '#13c8ea', 2.5);
    return room;
}

function piece(points: readonly (readonly [number, number])[]) {
    const shape = new THREE.Shape();
    points.forEach(([x, y], i) => (i ? shape.lineTo(x - WIDE / 2, TALL / 2 - y) : shape.moveTo(x - WIDE / 2, TALL / 2 - y)));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 1 });
    geometry.translate(0, 0, -DEPTH / 2);
    return geometry;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
// a little past, then back: an object coming to rest
const settle = (t: number) => {
    const c = 1.4;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

type Band = { position: { value: number }; colour: { value: THREE.Color } };

/** The amber edge, optionally with a narrow band of light that can be run along it, measured along x + y. */
function edgeMaterial(withBand: boolean) {
    const material = new THREE.MeshPhysicalMaterial({
        color: ORANGE,
        roughness: 0.32,
        metalness: 0,
        transmission: 0.55,
        thickness: 0.35,
        ior: 1.45,
        attenuationColor: new THREE.Color('#e27a14'),
        attenuationDistance: 0.5,
        emissive: new THREE.Color('#4a2000'),
    });
    if (!withBand) return material;
    const band: Band = { position: { value: 99 }, colour: { value: new THREE.Color() } };
    material.userData.band = band;
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uBand = band.position;
        shader.uniforms.uBandColour = band.colour;
        shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vShape;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShape = position;');
        shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vShape;\nuniform float uBand;\nuniform vec3 uBandColour;')
            .replace(
                '#include <emissivemap_fragment>',
                '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uBandColour * 16.0 * smoothstep(0.3, 0.0, abs(vShape.x + vShape.y - uBand));',
            );
    };
    return material;
}

function Z({ reduced, onSettled }: { reduced: boolean; onSettled: () => void }) {
    const group = useRef<THREE.Group>(null);
    const key = useRef<THREE.DirectionalLight>(null);
    const diagonal = useRef<THREE.Mesh>(null);
    const time = useRef(reduced ? SETTLED : 0);
    const done = useRef(false);
    const get = useThree((state) => state.get);

    const parts = useMemo(() => {
        const chrome = new THREE.MeshPhysicalMaterial({ color: '#46424b', metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.2 });
        return {
            chrome,
            plain: edgeMaterial(false),
            swept: edgeMaterial(true),
            geometry: { top: piece(PIECES.top), diagonal: piece(PIECES.diagonal), bottom: piece(PIECES.bottom) },
        };
    }, []);

    // studio reflections for the chrome, from a generated room rather than a downloaded picture
    useEffect(() => {
        const { gl, scene, invalidate } = get();
        const pmrem = new THREE.PMREMGenerator(gl);
        const room = studio();
        const texture = pmrem.fromScene(room, 0.02).texture;
        scene.environment = texture;
        invalidate();
        return () => {
            scene.environment = null;
            texture.dispose();
            pmrem.dispose();
            room.traverse((o) => {
                if (o instanceof THREE.Mesh) {
                    o.geometry.dispose();
                    (o.material as THREE.Material).dispose();
                }
            });
        };
    }, [get]);

    useEffect(() => () => {
        Object.values(parts.geometry).forEach((g) => g.dispose());
        [parts.chrome, parts.plain, parts.swept].forEach((m) => m.dispose());
    }, [parts]);

    useFrame((state, delta) => {
        if (done.current) return;
        time.current = Math.min(SETTLED, time.current + Math.min(delta, 1 / 30));
        const t = time.current;

        const turn = clamp01(t / TURN);
        if (group.current) {
            group.current.rotation.y = -0.62 + 0.3 * settle(turn); // ends at -0.32 rad
            group.current.rotation.x = 0.1 - 0.05 * easeOut(turn);
        }
        const lit = easeOut(clamp01(t / (TURN * 0.8)));
        if (key.current) key.current.intensity = 0.3 + 3.9 * lit;
        state.scene.environmentIntensity = 0.05 + 0.95 * lit;

        // the reflection, top right to bottom left along the diagonal
        const edge = diagonal.current?.material;
        const band = Array.isArray(edge) ? (edge[1].userData.band as Band) : undefined;
        const sweep = (t - SWEEP_START) / SWEEP;
        if (band && sweep > 0 && sweep < 1) {
            band.position.value = 3.6 - 6.6 * sweep;
            const at = sweep * (SWEEP_COLOURS.length - 1);
            const i = Math.min(SWEEP_COLOURS.length - 2, Math.floor(at));
            band.colour.value.copy(SWEEP_COLOURS[i]).lerp(SWEEP_COLOURS[i + 1], at - i).multiplyScalar(Math.sin(Math.PI * sweep));
        } else if (band) {
            band.position.value = 99;
        }

        if (t >= SETTLED) {
            done.current = true;
            onSettled();
        }
    });

    const layers: [keyof typeof PIECES, number, THREE.Material][] = [
        ['top', 0, parts.plain],
        ['diagonal', -(DEPTH + STEP), parts.swept],
        ['bottom', -2 * (DEPTH + STEP), parts.plain],
    ];

    return (
        <>
            <ambientLight intensity={0.12} />
            {/* the warm key light from the right, which also throws the shadow */}
            <directionalLight
                ref={key}
                color="#ffb35a"
                position={[6, 2.2, 4.5]}
                castShadow
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-5}
                shadow-camera-right={5}
                shadow-camera-top={5}
                shadow-camera-bottom={-5}
                shadow-bias={-0.0004}
                shadow-radius={6}
            />

            <group ref={group} position={[0.1, 0, 0]}>
                {layers.map(([name, z, edge]) => (
                    <mesh key={name} ref={name === 'diagonal' ? diagonal : undefined} geometry={parts.geometry[name]} material={[parts.chrome, edge]} position={[0, 0, z]} castShadow receiveShadow />
                ))}
            </group>

            {/* the black wall behind: it shows only the shadow, so the page's grid stays visible */}
            <mesh position={[0, 0, -1.6]} receiveShadow>
                <planeGeometry args={[30, 30]} />
                <shadowMaterial opacity={0.6} />
            </mesh>
        </>
    );
}

/**
 * The canvas. `running` keeps the loop going while the Z is moving and on screen; otherwise it draws only
 * when asked (on resize), and once settled it never draws on its own again.
 */
export default function ZScene({ running, reduced, onSettled, fallback }: { running: boolean; reduced: boolean; onSettled: () => void; fallback: ReactNode }) {
    return (
        <Canvas
            shadows="percentage"
            dpr={[1, 1.75]}
            frameloop={running ? 'always' : 'demand'}
            camera={{ fov: 30, near: 0.5, far: 40, position: [0, 0, 10.5] }}
            gl={{ antialias: true, alpha: true }}
            fallback={fallback}
            aria-hidden="true"
        >
            <Z reduced={reduced} onSettled={onSettled} />
        </Canvas>
    );
}
