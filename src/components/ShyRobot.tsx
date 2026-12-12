import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { TargetAndTransition } from 'framer-motion';
import squint from '../assets/shy/squint.webp';
import squintMarks from '../assets/shy/squint-marks.webp';
import hide from '../assets/shy/hide.webp';
import hideMarks from '../assets/shy/hide-marks.webp';
import pillow from '../assets/shy/pillow.webp';
import pillowMarks from '../assets/shy/pillow-marks.webp';
import flop from '../assets/shy/flop.webp';
import flopMarks from '../assets/shy/flop-marks.webp';

// A shy little robot that acts through four poses: it squeezes its eyes shut, hides its face,
// peeks over a pillow and finally flops down. All four pictures share one canvas.

export type ShyPose = 'squint' | 'hide' | 'pillow' | 'flop';

const HOLD = 2200; // how long each pose lasts, in milliseconds
const forever = (duration: number) => ({ duration, repeat: Infinity, ease: 'easeInOut' as const });
const popping: TargetAndTransition = { scale: [1, 1.22, 1], rotate: [-4, 6, -4], transition: forever(0.8) };

const poses: { name: ShyPose; body: string; marks: string; marksAt: string; move: TargetAndTransition; marksMove: TargetAndTransition }[] = [
    // trembling
    { name: 'squint', body: squint, marks: squintMarks, marksAt: '83% 15%', move: { x: [0, -3, 3, -3, 3, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 0.35 } }, marksMove: popping },
    // bobbing behind its hands
    { name: 'hide', body: hide, marks: hideMarks, marksAt: '85% 22%', move: { y: [0, -7, 0], transition: forever(1.1) }, marksMove: { y: [6, -12], opacity: [0, 1, 0], transition: forever(1.1) } },
    // swaying with the pillow
    { name: 'pillow', body: pillow, marks: pillowMarks, marksAt: '85% 25%', move: { rotate: [-3, 3, -3], transition: forever(1.8) }, marksMove: popping },
    // flat on its tummy, breathing, head spinning
    { name: 'flop', body: flop, marks: flopMarks, marksAt: '9% 45%', move: { scaleY: [1, 1.045, 1], transition: forever(1.6) }, marksMove: { rotate: [0, 360], transition: { duration: 2.4, repeat: Infinity, ease: 'linear' } } },
];

/** `say` goes in a bubble over its head; `pose` holds one pose, for example while a button is hovered. */
export default function ShyRobot({ say, pose }: { say: string; pose?: ShyPose | null }) {
    const reduced = useReducedMotion();
    const [step, setStep] = useState(0);
    const current: ShyPose = pose ?? (reduced ? 'pillow' : poses[step % poses.length].name);

    useEffect(() => {
        if (reduced || pose) return;
        const timer = window.setInterval(() => setStep((s) => s + 1), HOLD);
        return () => window.clearInterval(timer);
    }, [reduced, pose]);

    return (
        <div className="relative pt-9">
            {/* the bubble comes down with the robot when it flops */}
            <motion.p
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1, y: current === 'flop' ? 62 : 0 }}
                transition={{ type: 'spring', damping: 16 }}
                className="absolute left-1/2 top-0 z-30 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-[0_8px_22px_rgba(15,23,42,0.16)]"
            >
                {say}
                <span aria-hidden="true" className="absolute -bottom-[5px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b border-r border-slate-200 bg-white" />
            </motion.p>

        <div role="img" aria-label="A shy little robot, sad to see you go" className="relative aspect-[404/377] w-full">
            <span aria-hidden="true" className="absolute inset-x-[18%] bottom-0 h-4 rounded-[50%] bg-slate-900/15 blur-md" />
            {poses.map(({ name, body, marks, marksAt, move, marksMove }) => {
                const on = name === current;
                return (
                    // all four stay loaded, so a change of pose never flickers
                    <motion.div
                        key={name}
                        className="absolute inset-0 origin-bottom"
                        initial={false}
                        animate={on
                            ? { opacity: 1, scaleX: reduced ? 1 : [1.08, 0.96, 1], scaleY: reduced ? 1 : [0.88, 1.05, 1] }
                            : { opacity: 0 }}
                        transition={{ duration: 0.35, opacity: { duration: 0.12 } }}
                    >
                        <motion.img src={body} alt="" draggable={false} className="absolute inset-0 h-full w-full origin-bottom" animate={on && !reduced ? move : undefined} />
                        <motion.img src={marks} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ transformOrigin: marksAt }} animate={on && !reduced ? marksMove : undefined} />
                    </motion.div>
                );
            })}
        </div>
        </div>
    );
}
