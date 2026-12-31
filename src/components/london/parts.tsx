import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion, animate } from 'framer-motion';

const EASE = [0.23, 1, 0.32, 1] as const;

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, accent, text, center }: {
  eyebrow?: string; title: string; accent: string; text?: string; center?: boolean;
}) {
  return (
    <Reveal className={center ? 'mx-auto max-w-4xl text-center' : 'max-w-2xl'}>
      {eyebrow && <p className={`font-robo mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#2563EB]`}>{eyebrow}</p>}
      <h2 className={`text-[clamp(1.8rem,min(3.6vw,6vh),3.1rem)] font-bold leading-[1.12] tracking-tight text-[#0B1030]`}>
        {title} <span className="text-gradient-brand">{accent}</span>
      </h2>
      {text && <p className={`mt-3 text-[15px] leading-relaxed text-slate-600`}>{text}</p>}
    </Reveal>
  );
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Split-flap lettering: each tile runs through a few characters and stops on its own. */
export function Flap({ text, delay = 0 }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce || !ref.current) return;
    const tiles = [...ref.current.querySelectorAll<HTMLElement>('[data-c]')];
    const timers: number[] = [];
    tiles.forEach((tile, i) => {
      const final = tile.dataset.c ?? '';
      if (final === ' ') return;
      tile.textContent = ' ';
      const turns = 4 + (i % 5);
      for (let t = 0; t <= turns; t++) {
        timers.push(window.setTimeout(() => {
          tile.textContent = t === turns ? final : GLYPHS[(i * 7 + t * 5) % GLYPHS.length];
          tile.animate([{ transform: 'rotateX(-80deg)' }, { transform: 'rotateX(0deg)' }], { duration: 70, easing: 'ease-out' });
        }, delay + i * 28 + t * 75));
      }
    });
    return () => {
      timers.forEach(clearTimeout);
      tiles.forEach((tile) => { tile.textContent = tile.dataset.c ?? ''; });
    };
  }, [inView, reduce, delay]);

  return (
    <span ref={ref} className="ld-flap">
      <span className="sr-only">{text}</span>
      {[...text].map((c, i) => <span key={i} data-c={c} aria-hidden="true">{c}</span>)}
    </span>
  );
}

export function Counter({ to, suffix, decimals = 0 }: { to: number; suffix: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!inView || !node) return;
    const controls = animate(0, to, {
      duration: reduce ? 0 : 1.6,
      ease: EASE,
      onUpdate: (v) => { node.textContent = v.toFixed(decimals) + suffix; },
    });
    return () => controls.stop();
  }, [to, suffix, decimals, inView, reduce]);

  return <span ref={ref} className="tabular-nums">{to.toFixed(decimals) + suffix}</span>;
}
