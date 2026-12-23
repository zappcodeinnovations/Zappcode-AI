import { Quote } from 'lucide-react';
import { Counter, Reveal, SectionHead } from './parts';

const stats = [
  { value: 9, suffix: '', label: 'AI Agents deployed' },
  { value: 40, suffix: '%', label: 'Average inventory cost reduction' },
  { value: 3.2, suffix: '×', decimals: 1, label: 'Average first-year ROI' },
  { value: 50, suffix: '+', label: 'Businesses onboarded' },
];

const studies = [
  { client: 'Global Retail Enterprise', quote: "Zappcode's AI reduced our excess inventory by 42% in just 3 months. The ROI was immediate.", metric: '42% Reduction', label: 'in excess stock' },
  { client: 'Leading Manufacturing Firm', quote: 'Automated end-to-end tracking increased our operational throughput without adding headcount.', metric: '28% Increase', label: 'in throughput' },
];

export default function Proof() {
  return (
    <section className="ld-screen relative overflow-hidden bg-[#F4F5FA] text-[#0B1030]">
      <div className="ld-wrap relative">
        <SectionHead
          center
          eyebrow="Proven results"
          title="Proven Impact &"
          accent="Enterprise Results"
          text="Quantifiable outcomes achieved by enterprise clients leveraging our demand intelligence platform."
        />
        <div className="mt-[clamp(24px,5vh,56px)] grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="ld-card px-5 py-[clamp(20px,4.5vh,52px)] text-center">
              <p className="ld-figure text-4xl font-bold leading-none text-[#0B1030] lg:text-5xl"><Counter to={s.value} suffix={s.suffix} decimals={s.decimals} /></p>
              <p className="mt-3 text-[13px] font-medium text-slate-600">{s.label}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {studies.map((s, i) => (
            <Reveal key={s.client} delay={0.1 + i * 0.08} className="ld-card px-6 py-[clamp(24px,4vh,44px)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-robo flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]"><Quote className="h-4 w-4" /> {s.client}</p>
                <p className="rounded-full bg-[#FFF4EC] px-3 py-1 text-xs font-bold text-[#C2410C]">{s.metric} <span className="font-medium">{s.label}</span></p>
              </div>
              <blockquote className="mt-3 text-[15px] leading-relaxed text-slate-700">"{s.quote}"</blockquote>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
