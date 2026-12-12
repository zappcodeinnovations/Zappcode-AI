import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, PlayCircle } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import Navbar from '../Navbar';
import heroVideo from '../../assets/hero-section.mp4';
import robot from '../../assets/hero/robot.webp';
import human from '../../assets/hero/human.webp';

// Homepage banner. The robot is what you see; under the pointer it turns into a person.
// The two pictures share one canvas and are lined up, so the swap happens in place.

const LENS = 0.17; // radius of the reveal, as a share of the figure's width

export default function HeroReveal() {
    const figure = useRef<HTMLDivElement>(null);
    const reduced = useReducedMotion();

    // Lens position (percent of the figure) and radius (pixels), eased so it glides.
    const x = useMotionValue(45);
    const y = useMotionValue(30);
    const radius = useMotionValue(0);
    const glideX = useSpring(x, { stiffness: 170, damping: 26, mass: 0.6 });
    const glideY = useSpring(y, { stiffness: 170, damping: 26, mass: 0.6 });
    const grow = useSpring(radius, { stiffness: 110, damping: 22 });
    const lensX = reduced ? x : glideX;
    const lensY = reduced ? y : glideY;
    const size = reduced ? radius : grow;
    const r = useTransform(size, (v) => Math.max(v, 0.01));

    const inLens = useMotionTemplate`radial-gradient(circle ${r}px at ${lensX}% ${lensY}%, #000 80%, transparent 100%)`;
    const outsideLens = useMotionTemplate`radial-gradient(circle ${r}px at ${lensX}% ${lensY}%, transparent 80%, #000 100%)`;
    const ringLeft = useMotionTemplate`${lensX}%`;
    const ringTop = useMotionTemplate`${lensY}%`;
    const ringSize = useTransform(r, (v) => v * 1.7);
    const ringOpacity = useTransform(r, [0, 60], [0, 1]);

    const reveal = (event: ReactPointerEvent) => {
        const box = figure.current?.getBoundingClientRect();
        if (!box) return;
        const px = ((event.clientX - box.left) / box.width) * 100;
        const py = ((event.clientY - box.top) / box.height) * 100;
        const over = px > -4 && px < 104 && py > -4 && py < 104;
        if (over) {
            // Appearing from nothing starts right under the pointer rather than flying in.
            if (radius.get() === 0) {
                x.jump(px);
                y.jump(py);
                glideX.jump(px);
                glideY.jump(py);
            }
            x.set(px);
            y.set(py);
        }
        radius.set(over ? box.width * LENS : 0);
    };

    // Phones and tablets have no hover, so the lens passes over the figure a few times by itself.
    useEffect(() => {
        if (reduced || !window.matchMedia('(hover: none)').matches) return;
        let frame = 0;
        const start = performance.now() + 1500;
        const step = (now: number) => {
            const t = now - start;
            const width = figure.current?.offsetWidth ?? 0;
            if (t > 0) {
                x.set(42 - 22 * Math.cos(t / 1100));
                y.set(36 + 14 * Math.sin(t / 800));
                radius.set(t < 14000 ? width * LENS * 1.2 : 0);
            }
            if (t < 14500) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [reduced, x, y, radius]);

    return (
        <section
            onPointerMove={reveal}
            onPointerDown={reveal}
            onPointerLeave={() => radius.set(0)}
            className="relative flex min-h-svh flex-col overflow-hidden"
            // --fig: figure width on desktop. It is as tall as the space under the navbar, unless the window is too narrow.
            style={{ background: 'var(--color-navy)', '--fig': 'min((100svh - 68px) * 1.623, 84vw)' } as CSSProperties}
        >
            <video autoPlay loop muted playsInline aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover">
                <source src={heroVideo} type="video/mp4" />
            </video>
            <div className="pointer-events-none absolute inset-0 bg-slate-900/80" />

            <div className="relative z-50">
                <Navbar />
            </div>

            <div className="relative z-20 flex w-full flex-col items-center px-5 pt-28 text-center sm:px-8 lg:flex-1 lg:items-start lg:justify-center lg:px-[4vw] lg:pb-10 lg:pt-20 lg:text-left lg:bg-[linear-gradient(90deg,rgba(11,18,34,0.9),rgba(11,18,34,0.7)_24%,transparent_37%)]">
                {/* The column ends where the robot's head begins. */}
                <div className="@container flex w-full max-w-3xl flex-col items-center lg:w-[clamp(290px,calc(96vw_-_var(--fig)*0.81_-_16px),720px)] lg:items-start">
                    <p className="ai-in mb-5 flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium" style={{ borderColor: 'var(--color-orange)', color: 'var(--color-orange)', background: 'rgba(15,23,42,0.4)' }}>
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-orange)', boxShadow: '0 0 8px var(--color-orange)' }} />
                        Generation-9 AI &bull; Live in Enterprise Today
                    </p>
                    <h1 className="ai-in mb-5 text-balance font-display text-[clamp(2.4rem,min(11cqw,9svh),4.5rem)] leading-[1.1] text-white">
                        AI That <span className="text-gradient-brand">Predicts Demand,</span> So You Never Have to Guess
                    </h1>
                    <p className="ai-in mb-7 max-w-xl text-pretty text-[clamp(16px,3cqw,20px)] leading-relaxed text-slate-300">
                        9 smart AI agents work together to watch your supply chain and make decisions in real time &mdash; helping you stay ahead before problems even happen.
                    </p>
                    <div className="ai-in flex flex-wrap justify-center gap-4 @max-md:gap-2.5 lg:justify-start">
                        <Link to="/book-demo" className="bg-gradient-brand flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white @max-md:px-3.5 @max-md:text-sm transition-transform hover:-translate-y-1" style={{ boxShadow: '0 4px 20px rgba(249,115,22,0.3)' }}>
                            <Calendar size={18} aria-hidden="true" /> Book a Free Demo
                        </Link>
                        <a href="#how-it-works-light" className="flex items-center gap-2 rounded-xl border px-6 py-3 font-semibold @max-md:px-3.5 @max-md:text-sm transition-all hover:-translate-y-1 hover:bg-cyan-500/10" style={{ borderColor: 'var(--color-cyan)', color: 'var(--color-cyan)' }}>
                            <PlayCircle size={18} aria-hidden="true" /> See How It Works
                        </a>
                    </div>
                    <p className="mt-8 font-mono text-[11px] uppercase leading-relaxed tracking-[0.1em] text-slate-400">
                        Trusted by teams in FMCG &middot; Retail &middot; Pharma &middot; Manufacturing &middot; E-Commerce
                    </p>
                </div>
            </div>

            <motion.div
                ref={figure}
                initial={{ opacity: 0, x: reduced ? 0 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                role="img"
                aria-label="A robot working at an AI dashboard. Moving the pointer over it shows a person doing the same work."
                className="relative z-10 mt-8 aspect-[1440/887] w-[108%] shrink-0 select-none self-center lg:absolute lg:bottom-0 lg:right-[calc(var(--fig)*-0.045)] lg:mt-0 lg:w-[var(--fig)] lg:self-auto lg:[mask-image:linear-gradient(90deg,transparent,#000_15%)]"
            >
                <motion.img src={robot} alt="" fetchPriority="high" draggable={false} className="absolute inset-0 h-full w-full" style={{ maskImage: outsideLens, WebkitMaskImage: outsideLens }} />
                <motion.img src={human} alt="" draggable={false} className="absolute inset-0 h-full w-full" style={{ maskImage: inLens, WebkitMaskImage: inLens }} />
                <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/60 shadow-[0_0_30px_rgba(34,211,238,0.35),inset_0_0_30px_rgba(34,211,238,0.2)]"
                    style={{ left: ringLeft, top: ringTop, width: ringSize, height: ringSize, opacity: ringOpacity }}
                />
            </motion.div>

            <motion.div
                aria-hidden="true"
                className="absolute bottom-5 left-[4vw] z-20 hidden lg:[@media(min-height:880px)]:block"
                animate={reduced ? undefined : { y: [0, 8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
                <ChevronDown size={24} className="text-slate-500" />
            </motion.div>
        </section>
    );
}
