import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Pause, Play, X } from 'lucide-react';

// A product video as a big black card that grows while it is scrolled to. It plays silently on
// its own, a "Play intro" pill rides along with the cursor, and a click opens it with sound.
// Without a video file yet, pass an animated picture as children; the pill then offers a live demo.

type Props = { src?: string; label: string; id?: string; children?: ReactNode };

const PILL_FROM_BOTTOM = 52;

export default function DemoShowcase({ src, label, id, children }: Props) {
    const wrap = useRef<HTMLElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const clip = useRef<HTMLVideoElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const navigate = useNavigate();
    const reduced = useReducedMotion();
    const inView = useInView(card, { amount: 0.25 });
    const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [open, setOpen] = useState(false);

    const { scrollYProgress } = useScroll({ target: wrap, offset: ['start end', 'start 0.1'] });
    const scale = useTransform(scrollYProgress, [0, 1], [0.66, 1]);

    // how far the pill has moved from where it rests: mid-card on a video, near the bottom otherwise
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const pillX = useSpring(x, { stiffness: 420, damping: 38 });
    const pillY = useSpring(y, { stiffness: 420, damping: 38 });
    const follow = (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        const shrink = box.width / event.currentTarget.offsetWidth || 1;
        x.set((event.clientX - box.left - box.width / 2) / shrink);
        const home = src ? event.currentTarget.offsetHeight / 2 : event.currentTarget.offsetHeight - PILL_FROM_BOTTOM;
        y.set((event.clientY - box.top) / shrink - home);
    };
    const rest = () => { x.set(0); y.set(0); };

    useEffect(() => {
        const video = clip.current;
        if (!video) return;
        if (inView && !paused && !open) void video.play().catch(() => undefined);
        else video.pause();
    }, [inView, paused, open]);

    const press = () => {
        if (!src) { navigate('/book-demo'); return; }
        setOpen(true);
        dialog.current?.showModal();
    };

    return (
        <section ref={wrap} id={id} aria-label={label} className="scroll-mt-20 overflow-hidden bg-white px-3 py-10 md:py-14">
            <motion.div
                ref={card}
                style={{ scale: reduced ? 1 : scale, transformOrigin: '50% 0%', width: 'min(100%, calc((100svh - 6rem) * 16 / 9))' }}
                className={`relative mx-auto overflow-hidden rounded-[20px] bg-black sm:rounded-[28px] md:rounded-[40px] ${src ? 'aspect-video' : 'aspect-[4/5] md:aspect-video'}`}
            >
                {src
                    ? <video ref={clip} src={src} muted loop playsInline preload="metadata" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain" />
                    : <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 pb-24">{children}</div>}

                <button
                    type="button"
                    onClick={press}
                    onPointerMove={follow}
                    onPointerLeave={rest}
                    aria-label={src ? `Play ${label} with sound` : `Book a live demo: ${label}`}
                    className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-sky-400 [@media(pointer:fine)]:cursor-none"
                >
                    <motion.span aria-hidden="true" style={{ x: pillX, y: pillY, top: src ? '50%' : `calc(100% - ${PILL_FROM_BOTTOM}px)` }} className="pointer-events-none absolute left-1/2 block">
                        <span className="flex w-max -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0B1030] shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
                            {src ? <><Play size={15} className="fill-current" /> Play intro</> : <>Book a live demo <ArrowRight size={16} /></>}
                        </span>
                    </motion.span>
                </button>

                {src && (
                    <button
                        type="button"
                        onClick={() => setPaused((v) => !v)}
                        aria-label={paused ? 'Play the preview' : 'Pause the preview'}
                        className="absolute bottom-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                        {paused ? <Play size={17} className="fill-current" aria-hidden="true" /> : <Pause size={17} className="fill-current" aria-hidden="true" />}
                    </button>
                )}
            </motion.div>

            {src && (
                <dialog
                    ref={dialog}
                    onClose={() => setOpen(false)}
                    onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
                    aria-label={label}
                    className="m-auto w-[min(1200px,94vw)] rounded-2xl bg-black p-0 backdrop:bg-black/80"
                >
                    <button type="button" onClick={() => dialog.current?.close()} aria-label="Close video" className="absolute right-3 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-sky-400">
                        <X size={18} aria-hidden="true" />
                    </button>
                    {open && <video src={src} className="max-h-[86vh] w-full object-contain" autoPlay controls playsInline />}
                </dialog>
            )}
        </section>
    );
}
