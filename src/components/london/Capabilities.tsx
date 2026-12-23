import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Bot, CheckCircle2, LayoutDashboard, PackageCheck, Settings, TrendingUp } from 'lucide-react';
import { Reveal, SectionHead } from './parts';

const services = [
  { title: 'AI Demand Forecasting', desc: 'Predict sales using historical data, market trends, and predictive models.', icon: TrendingUp },
  { title: 'Inventory Intelligence', desc: 'Dynamic supply chain optimization — never overstock, never run out.', icon: PackageCheck },
  { title: 'AI Dashboards', desc: 'One live view with AI-generated insights across your entire business.', icon: LayoutDashboard },
  { title: 'Custom CRM / ERP', desc: 'Tailored automation built around how your business actually works.', icon: Settings },
  { title: 'Business Process Automation', desc: 'Let AI handle the repetitive work, so your team can focus on what matters.', icon: Bot },
];

/** Five stations on one line; the line fills as the list scrolls through the window. */
export default function Capabilities() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 85%', 'end 70%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section className="ld-screen ld-grid bg-[#F8FAFC]">
      <div className="ld-wrap grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHead
            eyebrow="Existing capabilities"
            title="AI Built for"
            accent="Real Business Impact"
            text="Rising costs, unpredictable demand, and tighter margins are forcing UK businesses to rethink how they plan. Here's how we help."
          />
          <Reveal delay={0.1} className="mt-7 space-y-3">
            {['Deploy in weeks, not months — fits UK enterprise timelines', 'Works with your existing ERP and POS systems'].map((t) => (
              <p key={t} className="ld-card flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#0F172A]">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2563EB]" /> {t}
              </p>
            ))}
          </Reveal>
        </div>

        <ol ref={list} className="relative space-y-[clamp(8px,1.6vh,16px)] pl-10">
          <span aria-hidden="true" className="absolute bottom-6 left-[13px] top-6 w-1 rounded-full bg-slate-200" />
          <motion.span aria-hidden="true" style={{ scaleY: fill }} className="bg-gradient-brand absolute bottom-6 left-[13px] top-6 w-1 origin-top rounded-full" />
          {services.map(({ title, desc, icon: Icon }, i) => (
            <li key={title} className="relative">
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                className="absolute -left-[34px] top-1/2 -mt-2.5 h-5 w-5 rounded-full border-4 border-[#2563EB] bg-white"
              />
              <Reveal delay={i * 0.05} className="ld-card flex items-center gap-4 px-5 py-[clamp(10px,1.7vh,18px)]">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EFF6FF] text-[#2563EB]"><Icon className="h-5 w-5" /></span>
                <div>
                  <h3 className="font-head text-base font-bold text-[#0F172A]">{title}</h3>
                  <p className="mt-0.5 text-[13.5px] leading-snug text-slate-600">{desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
