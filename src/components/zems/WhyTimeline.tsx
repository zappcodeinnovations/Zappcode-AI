import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { benefits } from '../../data/zemsContent';

// "Why Choose ZEMS": a line of light runs down from the heading as you scroll.
// The cards wait, dim, on its left and right; when the light reaches one it gets its colour.

const tones = ['#2563EB'];

export default function WhyTimeline() {
    const track = useRef<HTMLDivElement>(null);
    const nodes = useRef<(HTMLSpanElement | null)[]>([]);
    const reduced = useReducedMotion();
    const [reached, setReached] = useState(0);

    // The tip of the light stays about two thirds down the screen.
    const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.68', 'end 0.68'] });
    const light = useSpring(scrollYProgress, { stiffness: 40, damping: 20, restDelta: 0.0002 });
    const tip = useTransform(light, (v) => `${v * 100}%`);
    const tipOpacity = useTransform(light, [0, 0.01, 0.99, 1], [0, 1, 1, 0]);

    useMotionValueEvent(light, 'change', (v) => {
        const y = v * (track.current?.offsetHeight ?? 0);
        // A node's place is its row's offset plus its own offset inside the row.
        setReached(nodes.current.filter((node) => node && (node.parentElement?.offsetTop ?? 0) + node.offsetTop <= y + 1).length);
    });

    return (
        <section className="overflow-x-clip bg-white py-16 md:py-24">
            <div className="mx-auto w-full max-w-[1100px] px-5 sm:px-8">
                <h2 className="text-balance text-center font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] text-slate-900">Why Choose ZEMS</h2>

                <div ref={track} className="relative mt-3 pt-8">
                    {/* The line: dim all the way, lit as far as you have scrolled */}
                    <span aria-hidden="true" className="absolute inset-y-0 left-4 w-[3px] -translate-x-1/2 rounded-full bg-slate-300/70 md:left-1/2" />
                    <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-4 w-[3px] origin-top rounded-full bg-linear-to-b from-blue-500 to-blue-600 md:left-1/2"
                        style={{ x: '-50%', scaleY: reduced ? 1 : light }}
                    />
                    {!reduced && (
                        <motion.span
                            aria-hidden="true"
                            className="absolute left-4 h-4 w-4 rounded-full bg-white ring-4 ring-blue-200 md:left-1/2"
                            style={{ top: tip, x: '-50%', y: '-50%', opacity: tipOpacity }}
                        />
                    )}
                    <span aria-hidden="true" className="absolute left-4 top-0 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-blue-500 md:left-1/2" />

                    <ul>
                        {benefits.map(([term, detail], i) => {
                            const last = i === benefits.length - 1;
                            const left = i % 2 === 0 && !last;
                            const filled = i === 0 || last;
                            const lit = reduced || i < reached;
                            const colour = tones[i % tones.length];
                            const from = left ? -90 : 90;
                            return (
                                <li key={term} className={`relative ${i === 0 ? '' : last ? 'mt-14 md:mt-16' : 'mt-14 md:mt-8'}`}>
                                    {/* Branch from the line to the card */}
                                    <span
                                        aria-hidden="true"
                                        className={`absolute left-4 top-11 h-[3px] w-6 -translate-y-1/2 bg-slate-300/70 ${last ? 'md:hidden' : left ? 'md:left-auto md:right-1/2 md:w-[60px]' : 'md:left-1/2 md:w-[60px]'}`}
                                    >
                                        <span
                                            className={`block h-full w-full transition-transform duration-500 ease-out ${left ? 'origin-left md:origin-right' : 'origin-left'} ${lit ? 'scale-x-100' : 'scale-x-0'}`}
                                            style={{ background: colour, boxShadow: `0 0 10px ${colour}` }}
                                        />
                                    </span>
                                    {/* Point on the line */}
                                    <span
                                        ref={(node) => { nodes.current[i] = node; }}
                                        aria-hidden="true"
                                        className={`absolute left-4 top-11 z-20 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white transition-all duration-500 md:left-1/2 ${last ? 'md:top-0' : ''} ${lit ? 'scale-125' : ''}`}
                                        style={{ background: lit ? colour : '#CBD5E1', boxShadow: lit ? `0 0 0 4px ${colour}33, 0 0 16px ${colour}` : 'none' }}
                                    />

                                    <motion.div
                                        initial={reduced ? false : { opacity: 0, x: last ? 0 : from, y: last ? 50 : 0 }}
                                        whileInView={{ opacity: 1, x: 0, y: 0 }}
                                        viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                                        transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
                                        className={`relative z-10 ml-10 ${last ? 'md:mx-auto md:w-[600px] md:text-center' : left ? 'md:ml-0 md:w-[calc(50%-60px)]' : 'md:ml-auto md:w-[calc(50%-60px)]'}`}
                                    >
                                        <div
                                            className="relative rounded-[22px] border border-slate-200 bg-slate-50 p-6 transition-shadow duration-1000 md:p-7"
                                            style={{ boxShadow: lit ? `0 20px 44px ${colour}30` : 'none' }}
                                        >
                                            {/* The colour floods in from the side the light arrives on */}
                                            <span
                                                aria-hidden="true"
                                                className={`absolute -inset-px rounded-[22px] transition-[clip-path] duration-1000 ease-in-out ${lit ? 'delay-300' : ''}`}
                                                style={{
                                                    ...(filled
                                                        ? { background: `linear-gradient(125deg, #2563EB, #1D4ED8)` }
                                                        : { background: '#fff', border: '1px solid #E2E8F0', borderTop: `5px solid ${colour}` }),
                                                    clipPath: lit ? 'inset(0 0 0 0)' : last ? 'inset(0 0 100% 0)' : left ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                                                }}
                                            />
                                            <h3 className={`relative mb-2 font-display text-[1.6rem] leading-tight transition-colors duration-700 ${lit ? `delay-500 ${filled ? 'text-white' : 'text-slate-900'}` : 'text-slate-400'}`}>{term}</h3>
                                            <p className={`relative text-pretty leading-relaxed transition-colors duration-700 ${lit ? `delay-500 ${filled ? 'text-white/90' : 'text-slate-600'}` : 'text-slate-400'}`}>{detail}</p>
                                        </div>
                                    </motion.div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
