import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import HeroNetwork from './HeroNetwork';
import { goTo, goToForm } from './scroll';

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.23, 1, 0.32, 1] as const },
  });

  return (
    <section className="ld-hero ld-grid relative flex min-h-svh items-center overflow-hidden bg-white pb-6 text-[#0B1030]">
      <HeroNetwork />
      <div className="ld-wrap relative flex flex-col items-center text-center">
        <motion.h1 {...rise(0)} className="max-w-4xl text-balance font-display text-[clamp(2.2rem,min(4.3vw,8.4vh),4.4rem)] leading-[1.18]">
          What Will Your Customers Buy Next? <span className="text-gradient-brand">Let AI Tell You</span> Before You Stock It.
        </motion.h1>
        <motion.p {...rise(0.1)} className="mt-5 max-w-xl text-balance text-[18px] leading-relaxed text-slate-600">
          Meet our founders in London, 15 – 25 October 2026, and see how AI forecasts demand for your business.
        </motion.p>
        <motion.div {...rise(0.18)} className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button onClick={() => goTo('book-meeting')} className="ld-btn bg-gradient-brand justify-center text-white">
            Book a 30-Minute Meeting <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
          <button onClick={goToForm} className="ld-btn justify-center border border-[#0EA5E9] bg-white text-[#0369A1]">
            Talk to Our Team First
          </button>
        </motion.div>
        <motion.p {...rise(0.26)} className="mt-5 flex items-center gap-2.5 text-[15px] font-semibold text-[#1D4ED8]">
          <span className="ld-ping" aria-hidden="true" /> Limited meeting slots
        </motion.p>
      </div>
    </section>
  );
}
