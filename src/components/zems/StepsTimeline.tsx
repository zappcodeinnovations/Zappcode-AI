import { useRef, useState } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { steps } from '../../data/zemsContent';

// "How It Works": the line runs from step to step by itself, lighting each one as it arrives, then
// starts again. It runs across on a wide screen and down on a phone.

// milliseconds: the line travels, rests full, then fades before the next round
const TRAVEL = 4000;
const REST = 2200;
const FADE = 400;

/** The stretch of line from one step to the next. */
function Link({ progress, fade, from, to }: { progress: MotionValue<number>; fade: MotionValue<number>; from: number; to: number }) {
    const fill = useTransform(progress, [from, to], [0, 1], { clamp: true });
    return (
        <>
            <span aria-hidden="true" className="absolute -bottom-10 left-8 top-16 w-1 -translate-x-1/2 bg-slate-200 md:hidden">
                <motion.span className="block h-full w-full origin-top bg-linear-to-b from-blue-600 to-sky-500" style={{ scaleY: fill, opacity: fade }} />
            </span>
            <span aria-hidden="true" className="absolute left-1/2 top-8 hidden h-1 w-full -translate-y-1/2 bg-slate-200 md:block">
                <motion.span className="block h-full w-full origin-left bg-linear-to-r from-blue-600 to-sky-500" style={{ scaleX: fill, opacity: fade }} />
            </span>
        </>
    );
}

export default function StepsTimeline() {
    const track = useRef<HTMLOListElement>(null);
    const inView = useInView(track, { amount: 0.4 });
    const reduced = useReducedMotion();
    const [paused, setPaused] = useState(false);
    const [reached, setReached] = useState(0);
    const last = steps.length - 1;

    const clock = useRef(0);
    const progress = useMotionValue(reduced ? 1 : 0);
    const fade = useMotionValue(1);
    const running = inView && !paused && !reduced;

    useAnimationFrame((_, delta) => {
        if (!running) return;
        // a long gap (a background tab) must not jump the line ahead
        clock.current = (clock.current + Math.min(delta, 50)) % (TRAVEL + REST);
        progress.set(Math.min(1, clock.current / TRAVEL));
        fade.set(Math.min(1, (TRAVEL + REST - clock.current) / FADE));
    });

    useMotionValueEvent(progress, 'change', (v) => {
        setReached(steps.filter((_, i) => v >= i / last - 0.005).length);
    });

    return (
        <div>
            <ol ref={track} className="grid gap-10 md:grid-cols-3 md:gap-0">
                {steps.map((step, i) => {
                    const lit = reduced || i < reached;
                    return (
                        <li key={step.title} className="relative flex items-start gap-5 md:flex-col md:items-center md:gap-0 md:px-4 md:text-center">
                            {i < last && <Link progress={progress} fade={fade} from={i / last} to={(i + 1) / last} />}
                            <span
                                aria-hidden="true"
                                className={`relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 font-display text-2xl transition-[background-color,border-color,color,scale,box-shadow] duration-500 ${lit ? 'scale-110 border-white bg-blue-600 text-white shadow-[0_0_0_6px_#DBEAFE]' : 'border-slate-200 bg-white text-slate-400'}`}
                            >
                                {i + 1}
                            </span>
                            <div className={`transition-[opacity,translate] duration-700 md:mt-5 ${lit ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-40'}`}>
                                <h3 className="mb-2 font-display text-2xl text-slate-900">{step.title}</h3>
                                <p className="max-w-xs text-pretty leading-relaxed text-slate-600">{step.description}</p>
                            </div>
                        </li>
                    );
                })}
            </ol>
            {!reduced && (
                <button
                    type="button"
                    onClick={() => setPaused((v) => !v)}
                    aria-label={paused ? 'Play the steps' : 'Pause the steps'}
                    className="mx-auto mt-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                    {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                </button>
            )}
        </div>
    );
}
