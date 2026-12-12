import React, { useRef } from 'react';
import { motion, useInView, useSpring, useTransform, useScroll, useMotionValueEvent, MotionValue } from 'framer-motion';
import { Target, Zap, ShieldCheck, Crown, Code, PenTool, Star, Users, Lightbulb } from 'lucide-react';
import founderImg from '../assets/founder.png';
import enggTeamImg from '../assets/engg-team.png';
import productTeamImg from '../assets/product-team.png';
import AboutScene3D from './AboutScene3D';
import aboutResponsiveImg from '../assets/about-responsive.png';

const StatCounter = ({ endValue, suffix = "", isFloat = false }: { endValue: number, suffix?: string, isFloat?: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const springValue = useSpring(0, { stiffness: 40, damping: 20 });

  React.useEffect(() => {
    if (inView) {
      springValue.set(endValue);
    }
  }, [inView, endValue, springValue]);

  const display = useTransform(springValue, (current) => {
    if (isFloat) return current.toFixed(1) + suffix;
    return Math.floor(current) + suffix;
  });

  return <motion.span ref={ref}>{display}</motion.span>;
};

const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 400, damping: 40 });
  const y = useSpring(0, { stiffness: 400, damping: 40 });
  const rotateX = useTransform(y, [-0.5, 0.5], ["3deg", "-3deg"]);
  const rotateY = useTransform(x, [-0.5, 0.5], ["-3deg", "3deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`relative ${className || ''} [perspective:1000px]`}
    >
      <div style={{ transform: "translateZ(12px) scale(0.988)" }} className="w-full h-full">
        {children}
      </div>
    </motion.div>
  );
};

const TimelineItem = ({ year, text, targetProgress, currentProgress }: { year: string, text: string, targetProgress: number, currentProgress: MotionValue<number> }) => {
  const [isActive, setIsActive] = React.useState(false);

  useMotionValueEvent(currentProgress, "change", (latest) => {
    if (latest >= targetProgress && !isActive) {
      setIsActive(true);
    }
  });

  return (
    <div className="relative pl-12 md:pl-0 md:pt-14 mb-10 md:mb-0 md:flex-1 md:text-center w-full md:px-4">
      {/* Dot */}
      <div
        className={`absolute left-[11px] md:left-1/2 md:-ml-[6px] top-0 md:top-[18px] w-3 h-3 rounded-full transition-all duration-500 border-2 ${isActive ? 'bg-cyan-400 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.6)] scale-150' : 'bg-slate-800 border-slate-600'}`}
      />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isActive ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
      >
        <div className="text-xl md:text-2xl font-bold text-white mb-3">{year}</div>
        <p style={{ color: '#cbd5e1' }} className="text-[13px] md:text-sm leading-relaxed max-w-[250px] mx-auto opacity-90">
          {text}
        </p>
      </motion.div>
    </div>
  );
};

export default function AboutUs() {
  const s1Ref = useRef(null);
  const s1InView = useInView(s1Ref, { once: true, amount: 0.2 });

  const s2Ref = useRef(null);
  const s2InView = useInView(s2Ref, { once: true, amount: 0.2 });

  const s3Ref = useRef(null);
  const s3InView = useInView(s3Ref, { once: true, amount: 0.2 });

  const s4Ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: s4Ref,
    offset: ["start center", "end center"]
  });

  const s5Ref = useRef(null);
  const s5InView = useInView(s5Ref, { once: true, amount: 0.2 });

  return (
    <div className="w-full overflow-hidden font-sans">
      {/* SECTION 1 — HERO INTRO (Light) */}
      <section ref={s1Ref} className="relative pt-28 pb-12 md:pt-36 md:pb-20 lg:pt-40 lg:pb-24 bg-[#F8FAFC] flex flex-col lg:flex-row items-center max-md:min-h-[max(100svh,1120px)] md:min-h-[100svh] lg:min-h-[50vh] px-6 overflow-hidden">

        {/* Desktop: the illustration as a 3D scene. The flat picture it was cut from is kept in assets/about-banner.png. */}
        <div className="hidden lg:block absolute inset-0 z-0 pointer-events-none [container-type:size]">
          <AboutScene3D />
        </div>

        {/* Phones: the tall picture behind the words. */}
        <div
          className="block md:hidden absolute inset-0 z-0 pointer-events-none bg-no-repeat bg-bottom bg-cover"
          style={{
            backgroundImage: `url(${aboutResponsiveImg})`,
          }}
        />

        <div className="max-w-6xl mx-auto w-full relative z-10 flex flex-col lg:block">

          {/* Text Content */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left max-w-2xl mt-4 lg:mt-0 relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={s1InView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="text-sm font-semibold tracking-widest text-blue-600 uppercase mb-4 drop-shadow-sm lg:drop-shadow-none"
            >
              ABOUT ZAPPCODE
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={s1InView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-[56px] lg:text-[64px] font-bold text-slate-900 leading-tight mb-6"
            >
              Built for Teams <br className="hidden lg:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 drop-shadow-sm lg:drop-shadow-none">
                Flying Blind on Demand
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={s1InView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-[15px] md:text-lg text-slate-600 max-w-[600px] leading-relaxed relative z-10"
            >
              Zappcode was born from a simple frustration: enterprise teams with mountains of data still make demand decisions by gut feel. We built 9 AI agents that turn your existing ERP, POS, and spreadsheet data into real-time intelligence — without months of integration work.
            </motion.p>
          </div>

          {/* Tablets: the 3D scene sits under the words instead of behind them. */}
          {/* The scene is wider than it needs to be (the picture sits on its right), so it is sized by its
              height and shifted until the robot is in the middle. */}
          <div className="hidden md:block lg:hidden relative w-full h-[min(80vw,640px)] mt-6 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/2 h-full aspect-[1717/916] -translate-x-[76%] [container-type:size]">
              <AboutScene3D />
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2 — WHAT WE STAND FOR (Dark) */}
      <section ref={s2Ref} className="py-16 md:py-24 bg-[#0F172A] relative px-6 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={s2InView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-sm font-bold tracking-widest text-cyan-400 uppercase mb-12 text-center"
          >
            WHAT WE STAND FOR
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={s2InView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.15 }}>
              <TiltCard className="h-full">
                <div className="h-full bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-8 hover:border-blue-500/50 transition-colors shadow-2xl">
                  <motion.div
                    initial={{ scale: 0 }} animate={s2InView ? { scale: 1 } : {}} transition={{ type: "spring", delay: 0.4 }}
                    className="w-14 h-14 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 text-blue-400"
                  >
                    <Target size={28} />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-4">Precision Over Speed</h3>
                  <p style={{ color: '#cbd5e1' }} className="leading-relaxed text-sm md:text-base">
                    Every recommendation Zappcode makes is traceable back to a real signal in your data — not a heuristic, not a guess. Accurate forecasts built on your actual history beat fast estimates every time.
                  </p>
                </div>
              </TiltCard>
            </motion.div>

            {/* Card 2 */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={s2InView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.3 }}>
              <TiltCard className="h-full">
                <div className="h-full bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-8 hover:border-orange-500/50 transition-colors shadow-2xl">
                  <motion.div
                    initial={{ scale: 0 }} animate={s2InView ? { scale: 1 } : {}} transition={{ type: "spring", delay: 0.55 }}
                    className="w-14 h-14 rounded-xl bg-orange-500/10 flex items-center justify-center mb-6 text-orange-400"
                  >
                    <Zap size={28} />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-4">Intelligence Without Friction</h3>
                  <p style={{ color: '#cbd5e1' }} className="leading-relaxed text-sm md:text-base">
                    Enterprise AI should plug into what you already use — ERP, POS, spreadsheets — not replace it. Live in under 48 hours means we mean it. No six-month implementation projects.
                  </p>
                </div>
              </TiltCard>
            </motion.div>

            {/* Card 3 */}
            <motion.div initial={{ opacity: 0, y: 40 }} animate={s2InView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.45 }}>
              <TiltCard className="h-full">
                <div className="h-full bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl p-8 hover:border-cyan-500/50 transition-colors shadow-2xl">
                  <motion.div
                    initial={{ scale: 0 }} animate={s2InView ? { scale: 1 } : {}} transition={{ type: "spring", delay: 0.7 }}
                    className="w-14 h-14 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-6 text-cyan-400"
                  >
                    <ShieldCheck size={28} />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-4">Audit-First Architecture</h3>
                  <p style={{ color: '#cbd5e1' }} className="leading-relaxed text-sm md:text-base">
                    Every agent decision is logged, explainable, and reviewable by your team. Full visibility isn't an optional add-on — it's the foundation we build everything on.
                  </p>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — BY THE NUMBERS (Light) */}
      <section ref={s3Ref} className="py-16 md:py-24 bg-[#F8FAFC] px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={s3InView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-sm font-bold tracking-widest text-gray-500 uppercase mb-12 text-center"
          >
            BY THE NUMBERS
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-8 text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={s3InView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1 }}>
              <div className="text-5xl md:text-6xl lg:text-[70px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 mb-4 drop-shadow-sm">
                <StatCounter endValue={9} />
              </div>
              <div className="text-gray-500 font-semibold tracking-wide text-sm md:text-base uppercase">Specialized AI Agents</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={s3InView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2 }}>
              <div className="text-5xl md:text-6xl lg:text-[70px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 mb-4 drop-shadow-sm">
                <StatCounter endValue={48} suffix="h" />
              </div>
              <div className="text-gray-500 font-semibold tracking-wide text-sm md:text-base uppercase">Avg. Deployment Time</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={s3InView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.3 }}>
              <div className="text-5xl md:text-6xl lg:text-[70px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 mb-4 drop-shadow-sm">
                <StatCounter endValue={40} suffix="%" />
              </div>
              <div className="text-gray-500 font-semibold tracking-wide text-sm md:text-base uppercase">Inventory Cost Reduction</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={s3InView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.4 }}>
              <div className="text-5xl md:text-6xl lg:text-[70px] font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-orange-500 mb-4 drop-shadow-sm">
                <StatCounter endValue={3.2} suffix="×" isFloat={true} />
              </div>
              <div className="text-gray-500 font-semibold tracking-wide text-sm md:text-base uppercase">First-Year ROI</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — OUR JOURNEY / MILESTONES (Dark) */}
      <section className="py-16 md:py-24 bg-[#0F172A] px-6 text-white overflow-hidden relative">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-orange-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="mb-14 md:mb-16 text-center">
            <div className="text-sm font-bold tracking-widest text-cyan-400 uppercase mb-4">OUR JOURNEY</div>
            <h2 className="text-3xl md:text-[44px] font-bold text-white leading-tight">From an Idea to an <br className="hidden md:block" /> Enterprise Platform</h2>
          </div>

          <div ref={s4Ref} className="relative min-h-[500px] md:min-h-auto flex flex-col md:flex-row justify-between items-start md:items-start pt-4 md:gap-4 lg:gap-8">

            {/* Desktop Horizontal Line */}
            <motion.div
              className="hidden md:block absolute h-1 left-[12.5%] right-[12.5%] top-[38px] origin-left bg-gradient-to-r from-blue-600 via-orange-500 to-cyan-500 rounded-full"
              style={{ scaleX: scrollYProgress }}
            />
            {/* Mobile Vertical Line */}
            <motion.div
              className="md:hidden absolute w-1 top-[10px] bottom-[10px] left-[15px] origin-top bg-gradient-to-b from-blue-600 via-orange-500 to-cyan-500 rounded-full"
              style={{ scaleY: scrollYProgress }}
            />

            {/* Background track line */}
            <div className="hidden md:block absolute h-1 left-[12.5%] right-[12.5%] top-[38px] bg-slate-800 rounded-full -z-10" />
            <div className="md:hidden absolute w-1 top-[10px] bottom-[10px] left-[15px] bg-slate-800 rounded-full -z-10" />

            {[
              { year: "2022", text: "Identified the demand-planning gap in mid-market enterprises across South Asia.", progress: 0.1 },
              { year: "2023", text: "First agent deployed: Forecast Intelligence — reducing stockouts by 31% in an FMCG pilot.", progress: 0.4 },
              { year: "2024", text: "Expanded to 9 autonomous agents, covering the full demand intelligence lifecycle.", progress: 0.7 },
              { year: "2025", text: "Zappcode opens to the enterprise waitlist — 50+ companies onboarding.", progress: 1.0 },
            ].map((milestone, idx) => (
              <TimelineItem
                key={idx}
                year={milestone.year}
                text={milestone.text}
                targetProgress={milestone.progress}
                currentProgress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — THE TEAM (Light) */}
      <section ref={s5Ref} className="py-16 md:py-24 bg-[#F8FAFC] px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={s5InView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-sm font-bold tracking-widest text-blue-600 uppercase mb-4 text-center"
          >
            THE TEAM
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={s5InView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl md:text-[44px] font-bold text-slate-900 mb-12 text-center leading-tight"
          >
            The People Behind Zappcode
          </motion.h2>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              { name: 'Sanjog Meshram', role: 'Founder & CEO', image: founderImg, alt: 'Sanjog Meshram', position: 'object-top', tone: '#2563EB', RoleIcon: Crown, text: "Guiding the vision, strategy, and execution behind Zappcode's mission to democratize AI for every enterprise.", FactIcon: Star, fact: '10+ Years in Tech Leadership', sub: 'Founder & CEO. Builder. Visionary.' },
              { name: 'Engineering Team', role: 'AI & Platform', image: enggTeamImg, alt: 'Engineering Team', position: 'object-center', tone: '#EA580C', RoleIcon: Code, text: 'Building robust AI platforms and models that turn complex data into real-time business intelligence.', FactIcon: Users, fact: 'Experts in ML, Data & Cloud', sub: 'Scalable. Reliable. Future-ready.' },
              { name: 'Product Team', role: 'Design & Research', image: productTeamImg, alt: 'Product Team', position: 'object-center', tone: '#0E8FA0', RoleIcon: PenTool, text: 'Crafting intuitive experiences that simplify complex workflows and empower every decision.', FactIcon: Lightbulb, fact: 'Human-Centered Design', sub: 'Intuitive. Impactful. Engaging.' },
            ].map((person, i) => (
              <motion.li
                key={person.name}
                initial={{ opacity: 0, y: 30 }}
                animate={s5InView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.15, duration: 0.6 }}
                className={`flex ${i === 2 ? 'md:max-lg:col-span-2 md:max-lg:mx-auto md:max-lg:w-[calc(50%-1rem)]' : ''}`}
              >
                {/* Only the shadow, the border and a slow zoom of the photo change on hover. The card itself stays put. */}
                <article
                  className="group flex w-full flex-col rounded-[28px] border-2 bg-white p-3 transition-[box-shadow,border-color] duration-500 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
                  style={{ borderColor: `${person.tone}2E`, '--tone': person.tone } as React.CSSProperties}
                >
                  <div className="relative h-[230px] w-full overflow-hidden rounded-[20px]" style={{ background: `${person.tone}12` }}>
                    <img src={person.image} alt={person.alt} loading="lazy" className={`h-full w-full object-cover ${person.position} transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]`} />
                    <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 shadow-sm backdrop-blur-md">
                      <person.RoleIcon className="h-[18px] w-[18px]" style={{ color: person.tone }} strokeWidth={2.4} aria-hidden="true" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
                    <p className="mb-3 inline-flex w-fit items-center rounded-full px-3 py-1 text-[11.5px] font-bold uppercase tracking-wider" style={{ color: person.tone, background: `${person.tone}14` }}>
                      {person.role}
                    </p>
                    <h3 className="text-[21px] font-bold leading-tight text-slate-900">{person.name}</h3>
                    <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-slate-600">{person.text}</p>

                    <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: person.tone, boxShadow: `0 8px 18px ${person.tone}4D` }}>
                        <person.FactIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[13.5px] font-semibold text-slate-900">{person.fact}</p>
                        <p className="text-[12px] text-slate-500">{person.sub}</p>
                      </div>
                    </div>
                  </div>
                </article>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
