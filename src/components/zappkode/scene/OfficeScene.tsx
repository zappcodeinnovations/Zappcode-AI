import { memo, Suspense, type RefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import office from '../../../assets/zappkode/office.webp';
import Crew from './Crew';
import { Roof, Signboard, Walls } from './House';
import Rig from './Rig';
import { StageContext, type Stage } from './stage';
import Yard from './Yard';

/** The ZappKode office in 3D. `stage` carries how far the page has scrolled. */
function OfficeScene({ stage, night, running }: {
    stage: RefObject<Stage>; night: RefObject<HTMLDivElement | null>; running: boolean;
}) {
    return (
        <Canvas shadows="percentage" dpr={[1, 1.25]} frameloop={running ? 'always' : 'never'}
            camera={{ fov: 32, near: 0.5, far: 200, position: [0, 4, 24] }} gl={{ antialias: true, alpha: true }}
            // browsers without WebGL get the photograph instead
            fallback={<img src={office} alt="The ZappKode office" className="h-full w-full object-cover" />}>
            <StageContext.Provider value={stage}>
                <Rig night={night} />
                <Yard />
                <Walls />
                <Roof />
                <Suspense fallback={null}>
                    <Signboard />
                </Suspense>
                <Crew />
            </StageContext.Provider>
        </Canvas>
    );
}

export default memo(OfficeScene);
