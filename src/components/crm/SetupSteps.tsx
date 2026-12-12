import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

// The set-up steps, played slowly one after another: step one fills with its colour, a line in that
// colour runs to step two, step two fills, and so on. The whole thing repeats every 10 seconds; at the
// end of a round everything eases back to empty (no flash, no jump) and the next round begins.

const stepTones = ['#EA580C', '#2563EB', '#7C3AED', '#16A34A'];
const CYCLE = 10;    // seconds per round
const FIRST = 0.3;   // seconds before the first icon fills
const RUN = 2.2;     // seconds a line takes to reach the next icon
const WAIT = 0.35;   // pause after an icon fills, before its line starts
const FILL = 0.6;    // seconds an icon takes to fill
const HOLD_TO = 8.9; // everything stays filled until here, then eases back to empty
const EMPTY_AT = 9.9;

// when icon n fills, and when the line leaving it starts
const arrives = (n: number) => FIRST + n * (WAIT + RUN);
const lineStarts = (n: number) => arrives(n) + WAIT;
const frac = (seconds: number) => seconds / CYCLE;

const SHADOW_OFF = '0 8px 20px rgba(15,23,42,0)';

export type Step = { icon: LucideIcon; title: string; text: string };

export default function SetupSteps({ steps }: { steps: Step[] }) {
    const count = steps.length;
    const column = 100 / count;
    const list = useRef<HTMLOListElement>(null);
    const inView = useInView(list, { amount: 0.45 });
    const reduced = !!useReducedMotion();
    const play = inView && !reduced;

    return (
        <ol ref={list} className={`relative grid gap-10 md:grid-cols-2 lg:gap-6 ${count === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
            {/* the grey track, with the coloured lines drawing along it */}
            {steps.slice(0, -1).map((_, i) => {
                const start = lineStarts(i);
                return (
                    <span key={i} aria-hidden="true" className="absolute top-[31px] hidden h-[4px] overflow-hidden rounded-full bg-slate-200 lg:block" style={{ left: `${column / 2 + i * column}%`, width: `${column}%` }}>
                        <motion.span
                            className="block h-full origin-left rounded-full"
                            style={{ background: stepTones[i] }}
                            initial={{ scaleX: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
                            animate={reduced
                                ? { scaleX: 1, opacity: 1 }
                                : play
                                    ? { scaleX: [0, 0, 1, 1, 1, 0], opacity: [1, 1, 1, 1, 0, 0] }
                                    : { scaleX: 0, opacity: 0 }}
                            transition={play
                                ? { duration: CYCLE, repeat: Infinity, times: [0, frac(start), frac(start + RUN), frac(HOLD_TO), frac(EMPTY_AT), 1], ease: ['linear', 'easeInOut', 'linear', 'linear', 'linear'] }
                                : { duration: 0.3 }}
                        />
                    </span>
                );
            })}

            {steps.map(({ icon: Icon, title, text }, i) => {
                const tone = stepTones[i];
                const ring = `${tone}66`;
                const on = `0 12px 26px ${tone}66`;
                const a = arrives(i);
                const textTimes = [0, frac(a + 0.1), frac(a + 0.7), frac(HOLD_TO), frac(EMPTY_AT), 1];
                return (
                    <li key={title} className="relative flex flex-col items-center text-center">
                        {/* empty at first: white with a ring in its colour; then it fills, and eases back at the end */}
                        <motion.span
                            className="relative z-10 mb-5 flex h-16 w-16 items-center justify-center rounded-full border-4"
                            initial={reduced
                                ? { backgroundColor: tone, color: '#FFFFFF', borderColor: '#FFFFFF', boxShadow: on }
                                : { backgroundColor: '#FFFFFF', color: tone, borderColor: ring, boxShadow: SHADOW_OFF }}
                            animate={reduced
                                ? { backgroundColor: tone, color: '#FFFFFF', borderColor: '#FFFFFF', boxShadow: on }
                                : play
                                    ? {
                                        backgroundColor: ['#FFFFFF', '#FFFFFF', tone, tone, tone, '#FFFFFF', '#FFFFFF'],
                                        color: [tone, tone, '#FFFFFF', '#FFFFFF', '#FFFFFF', tone, tone],
                                        borderColor: [ring, ring, '#FFFFFF', '#FFFFFF', '#FFFFFF', ring, ring],
                                        boxShadow: [SHADOW_OFF, SHADOW_OFF, on, on, on, SHADOW_OFF, SHADOW_OFF],
                                        scale: [1, 1, 1.18, 1, 1, 1, 1],
                                    }
                                    : { backgroundColor: '#FFFFFF', color: tone, borderColor: ring, boxShadow: SHADOW_OFF, scale: 1 }}
                            transition={play
                                ? { duration: CYCLE, repeat: Infinity, ease: 'linear', times: [0, frac(a), frac(a + FILL / 2), frac(a + FILL), frac(HOLD_TO), frac(EMPTY_AT), 1] }
                                : { duration: 0.3 }}
                        >
                            <Icon size={26} aria-hidden="true" />
                        </motion.span>
                        <motion.div
                            initial={{ opacity: reduced ? 1 : 0.35 }}
                            animate={reduced ? { opacity: 1 } : play ? { opacity: [0.35, 0.35, 1, 1, 0.35, 0.35] } : { opacity: 0.35 }}
                            transition={play ? { duration: CYCLE, repeat: Infinity, ease: 'linear', times: textTimes } : { duration: 0.3 }}
                        >
                            <motion.p
                                className="mb-1 text-[13px] font-bold"
                                initial={{ color: reduced ? tone : '#94A3B8' }}
                                animate={reduced ? { color: tone } : play ? { color: ['#94A3B8', '#94A3B8', tone, tone, '#94A3B8', '#94A3B8'] } : { color: '#94A3B8' }}
                                transition={play ? { duration: CYCLE, repeat: Infinity, ease: 'linear', times: textTimes } : { duration: 0.3 }}
                            >
                                Step {i + 1}
                            </motion.p>
                            <h3 className="mb-2 font-display text-[1.5rem] leading-tight text-slate-900">{title}</h3>
                            <p className="mx-auto max-w-[16rem] text-pretty text-[15px] leading-relaxed text-slate-600">{text}</p>
                        </motion.div>
                    </li>
                );
            })}
        </ol>
    );
}
