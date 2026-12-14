import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { clamp, settle, useStage } from './stage';

type Vec = [number, number, number];

/**
 * One thing that gets built. It arrives during build step `step`; `at` (0 to 1) says how late in
 * that step, so the pieces of a wall or a gate follow one another. It flies in from `from`.
 */
export default function Part({ step, at = 0, from = [0, 5, 0], spin = 0, grow = false, position = [0, 0, 0], rotation = [0, 0, 0], children }: {
    step: number; at?: number; from?: Vec; spin?: number; grow?: boolean; position?: Vec; rotation?: Vec; children: ReactNode;
}) {
    const stage = useStage();
    const group = useRef<Group>(null);
    const last = useRef(-1);

    useFrame(() => {
        const node = group.current;
        if (!node) return;
        const progress = clamp((stage.current.built - step - at * 0.55) / 0.45);
        if (progress === last.current) return;
        last.current = progress;
        node.visible = progress > 0;
        const done = stage.current.still ? 1 : settle(progress);
        const left = 1 - done;
        node.position.set(position[0] + from[0] * left, position[1] + from[1] * left, position[2] + from[2] * left);
        node.rotation.set(rotation[0], rotation[1] + spin * left, rotation[2] + spin * 0.15 * left);
        node.scale.setScalar(grow ? Math.max(0.001, done) : 0.7 + 0.3 * done);
    });

    return <group ref={group} visible={false}>{children}</group>;
}
