import type { ReactNode } from 'react';
import { Reveal, SectionHead } from './parts';

// Small drawings, one per question. Illustrations only, so they carry no figures.
const Chart = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 240 80" className="ld-chart h-[clamp(52px,15vh,160px)] w-full" preserveAspectRatio="none" aria-hidden="true">
    {children}
  </svg>
);

const bars = (heights: number[], fill: (i: number) => string) =>
  heights.map((h, i) => (
    <rect key={i} className="ld-bar" style={{ animationDelay: `${i * 60}ms` }} x={6 + i * 29} y={76 - h} width="20" height={h} rx="4" fill={fill(i)} />
  ));

const questions = [
  {
    q: 'What will sell next?',
    text: 'Predict future demand by product, category, and location before peak seasons arrive.',
    chart: (
      <Chart>
        <path className="ld-line" pathLength={1} d="M4 66 L40 58 L72 62 L108 44 L140 48" fill="none" stroke="#2563EB" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path className="ld-dash" d="M140 48 L176 30 L204 34 L236 10" fill="none" stroke="#F97316" strokeWidth="3" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
      </Chart>
    ),
  },
  {
    q: 'What could run out?',
    text: 'Spot supply bottlenecks early to prevent lost revenue and unhappy customers.',
    chart: (
      <Chart>
        <path d="M0 58 H240" stroke="#F97316" strokeWidth="2" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
        {bars([70, 60, 52, 42, 33, 24, 16, 9], (i) => (i > 4 ? '#F97316' : '#93C5FD'))}
      </Chart>
    ),
  },
  {
    q: 'What are you overstocking?',
    text: 'Identify slow-moving inventory tied up in cash and cut storage costs.',
    chart: <Chart>{bars([30, 36, 70, 28, 64, 34, 74, 32], (i) => ([2, 4, 6].includes(i) ? '#0EA5E9' : '#CBD5E1'))}</Chart>,
  },
  {
    q: 'What should you purchase next?',
    text: 'Automate reorder recommendations based on lead times, supplier delays, and sales trends.',
    chart: (
      <Chart>
        <path className="ld-line" pathLength={1} d="M4 14 L76 62 L76 16 L156 66 L156 20 L236 58" fill="none" stroke="#2563EB" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <circle className="ld-blip" cx="76" cy="62" r="5" fill="#F97316" />
        <circle className="ld-blip" cx="156" cy="66" r="5" fill="#F97316" />
      </Chart>
    ),
  },
];

export default function Questions() {
  return (
    <section className="ld-screen ld-grid bg-[#F4F7FD]">
      <div className="ld-wrap">
        <SectionHead center title="Turn Your Business Data Into" accent="Better Decisions." />
        <div className="mt-[clamp(20px,4vh,44px)] grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {questions.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.08} className="ld-card flex flex-col p-5">
              {item.chart}
              <h3 className="font-head mt-4 text-[17px] font-bold leading-snug text-[#0F172A]">{item.q}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
