import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Section } from './ui';
import { headline } from './styles';

const text =
    'Most companies are still guessing demand. They plan with spreadsheets and old reports, and by the time they notice a problem it’s already too late: lost sales, wasted stock and missed opportunities.';

const stats = [
    ['73%', 'of forecasts turn out wrong'],
    ['₹2.3Cr', 'lost every year, per product'],
    ['4.7 days', 'to react to a market change'],
];

// Each word darkens as the reader scrolls to it.
function Word({ word, progress, from, to }: { word: string; progress: MotionValue<number>; from: number; to: number }) {
    const opacity = useTransform(progress, [from, to], [0.15, 1]);
    return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export default function Problem() {
    const ref = useRef<HTMLParagraphElement>(null);
    const reduced = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
    const words = text.split(' ');

    return (
        <Section tone="paper" id="problem">
            <h2 className="sr-only">The problem</h2>
            <p ref={ref} className={`${headline} mx-auto max-w-[26ch] text-center text-[clamp(1.9rem,4.4vw,3.75rem)] leading-[1.18]`}>
                {reduced
                    ? text
                    : words.map((word, i) => (
                        <Word key={i} word={word} progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length} />
                    ))}
            </p>

            <dl className="mt-20 grid border-t border-[#0B1030]/15 md:grid-cols-3">
                {stats.map(([value, label]) => (
                    <div key={label} className="flex flex-col border-b border-[#0B1030]/15 py-8 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0">
                        <dt className="order-2 mt-2 text-[15px] text-slate-600">{label}</dt>
                        <dd className={`${headline} text-6xl`}>{value}</dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}
