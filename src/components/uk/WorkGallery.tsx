import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { preload } from 'react-dom';
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useReducedMotion } from 'framer-motion';
import type { AnimationPlaybackControls } from 'framer-motion';
import { caseStudies, selectedWork, workPosters } from '../../data/ukEcommerceContent';
import type { WorkPoster } from '../../data/ukEcommerceContent';
import { Figures } from './ClientWork';
import EnquiryLink from './EnquiryLink';
import type { Rect } from './OrbitScene';
import Panel from './Panel';
import { body, display, focusRing, quick, textLink } from './ukShared';

// "Selected client work": campaign posters from both clients on a loop in depth, just before the client results.
// One project is readable from the start; the gallery then moves on by itself, pausing at each poster, and stops
// while the visitor hovers, focuses a control or reads a case study. Drag, swipe, the arrow keys or the buttons
// move it by hand. Choosing a poster flies that exact picture into its case study; "Back to work" flies it home
// and returns focus to where the visitor was. Without WebGL, or with reduced motion, a still gallery does the same.

const OrbitScene = lazy(() => import('./OrbitScene'));

const N = workPosters.length;
const HOLD = 3400; // ms a poster rests in the foreground
const EASE = [0.6, 0, 0.25, 1] as const;
const mod = (value: number) => ((value % N) + N) % N;
const shortest = (from: number, to: number) => ((((to - from) % N) + N + N / 2) % N) - N / 2;
const accent = (poster: WorkPoster) => `var(--color-uk-${poster.accent})`;
const studyOf = (poster: WorkPoster) => caseStudies.find((study) => study.id === poster.study)!;
const crop = (poster: WorkPoster) => `${poster.image.focus[0] * 100}% ${poster.image.focus[1] * 100}%`;

function canDraw3D() {
    try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
        return Boolean(gl);
    } catch {
        return false;
    }
}

export default function WorkGallery() {
    const reduced = useReducedMotion();
    const [webgl] = useState(canDraw3D);
    const moving = !reduced && webgl;

    const offset = useMotionValue(0); // the featured poster as a running number, 2.4 = on the way from 3 to 4
    const target = useRef(0);
    const travel = useRef<AnimationPlaybackControls | null>(null);
    const [featured, setFeatured] = useState(0); // updated when a poster settles, and the caption with it
    const [open, setOpen] = useState<number | null>(null);
    const [closing, setClosing] = useState(false);
    const [flight, setFlight] = useState<Rect | null>(null);

    const [near, setNear] = useState(false);
    const [inView, setInView] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [stopped, setStopped] = useState(false);
    const [announce, setAnnounce] = useState(false); // only changes the visitor asked for are read out
    const [ready, setReady] = useState(false);
    const [rect, setRect] = useState<Rect | null>(null);
    const [overPoster, setOverPoster] = useState(false);

    const stage = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLDivElement>(null);
    const featuredButton = useRef<HTMLButtonElement>(null);
    const returnFocus = useRef<HTMLElement | null>(null);
    const drag = useRef<{ id: number; x: number; y: number; from: number; on: boolean } | null>(null);
    const dragged = useRef(false);

    if (near) preload(workPosters[0].image.src, { as: 'image', crossOrigin: 'anonymous' }); // the texture loader asks the same way

    // draw only near the screen; move by itself only while most of the stage can be seen
    useEffect(() => {
        const el = stage.current;
        if (!el) return;
        const approach = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setNear(true); }, { rootMargin: '800px 0px' });
        const watch = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
        approach.observe(el);
        watch.observe(el);
        return () => {
            approach.disconnect();
            watch.disconnect();
        };
    }, []);

    /** Moves the orbit to poster number `to` (not wrapped), then runs `then`. */
    const go = useCallback((to: number, then?: () => void) => {
        travel.current?.stop();
        target.current = to;
        const distance = Math.abs(to - offset.get());
        if (!moving || distance < 0.001) {
            offset.set(to);
            setFeatured(mod(to));
            then?.();
            return;
        }
        travel.current = animate(offset, to, {
            duration: Math.min(2.4, 0.45 + distance * 1.25),
            ease: EASE,
            onComplete: () => {
                setFeatured(mod(to));
                then?.();
            },
        });
    }, [moving, offset]);

    const step = (direction: 1 | -1) => {
        setAnnounce(true);
        go(Math.round(target.current) + direction);
    };

    const auto = moving && !stopped && !hovered && !focused && !dragging && inView && open === null;
    useEffect(() => {
        if (!auto) return;
        const timer = window.setTimeout(() => go(target.current + 1), HOLD);
        return () => window.clearTimeout(timer);
    }, [auto, featured, go]);

    // ── the case study ──────────────────────────────────────────────────────────────────────

    const openStudy = (index: number, from: HTMLElement | null) => {
        if (dragged.current || open !== null) return;
        returnFocus.current = from ?? featuredButton.current;
        setAnnounce(false);
        go(target.current + shortest(mod(target.current), index), () => {
            setFlight(featuredButton.current?.getBoundingClientRect() ?? null);
            setOpen(index);
            const top = frame.current?.getBoundingClientRect().top ?? 0;
            if (top < 72) window.scrollBy({ top: top - 88, behavior: reduced ? 'instant' : 'smooth' });
        });
    };

    const closed = useCallback(() => {
        setOpen(null);
        setClosing(false);
    }, []);

    // back from a case study: focus returns to whatever opened it, once the stage can take focus again
    useEffect(() => {
        if (open !== null || !returnFocus.current) return;
        returnFocus.current.focus({ preventScroll: true });
        returnFocus.current = null;
    }, [open]);

    // ── dragging and swiping: horizontal only, so the page still scrolls ─────────────────────

    const onPointerDown = (event: ReactPointerEvent) => {
        dragged.current = false;
        if (open !== null || event.button !== 0) return;
        drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, from: offset.get(), on: false };
    };

    const onPointerMove = (event: ReactPointerEvent) => {
        const d = drag.current;
        if (!d || d.id !== event.pointerId) return;
        if (!d.on) {
            const dx = Math.abs(event.clientX - d.x);
            if (dx < 8 || dx < Math.abs(event.clientY - d.y)) return;
            d.on = true;
            dragged.current = true;
            travel.current?.stop();
            d.from = offset.get();
            d.x = event.clientX;
            stage.current?.setPointerCapture(event.pointerId);
            setDragging(true);
            setAnnounce(true);
        }
        const width = stage.current?.clientWidth ?? 1000;
        offset.set(d.from - (event.clientX - d.x) / (width * (width < 640 ? 0.6 : 0.3)));
    };

    const onPointerUp = (event: ReactPointerEvent) => {
        const d = drag.current;
        if (!d || d.id !== event.pointerId) return;
        drag.current = null;
        if (!d.on) return;
        // the click that ends a drag must not open a poster; anything after it may
        window.setTimeout(() => { dragged.current = false; });
        setDragging(false);
        const fling = Math.max(-1, Math.min(1, offset.getVelocity() * 0.2));
        go(Math.round(offset.get() + fling));
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'ArrowRight') step(1);
        else if (event.key === 'ArrowLeft') step(-1);
        else return;
        event.preventDefault();
    };

    const poster = workPosters[featured];
    const study = studyOf(poster);
    const isOpen = open !== null;
    const control = `inline-flex size-12 items-center justify-center border border-uk-cream/30 text-uk-cream hover:border-uk-cream hover:bg-uk-cream/10 ${focusRing} ${quick}`;

    return (
        <Panel id="selected-work" labelledBy="selected-work-title">
            <div ref={frame} className="-mx-5 grid sm:-mx-8 lg:-mx-10">
                <motion.div
                    ref={stage}
                    inert={isOpen}
                    aria-roledescription="carousel"
                    aria-labelledby="selected-work-title"
                    role="region"
                    animate={{ opacity: isOpen && !closing ? 0 : 1 }}
                    transition={{ duration: reduced ? 0 : isOpen && !closing ? 0.3 : 0.5, ease: 'easeOut' }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
                    onPointerLeave={() => { setHovered(false); setOverPoster(false); }}
                    onFocus={() => setFocused(true)}
                    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
                    onKeyDown={onKeyDown}
                    className={`relative isolate h-[46rem] touch-pan-y overflow-hidden bg-uk-canvas select-none [grid-area:1/1] sm:h-[44rem] lg:h-[clamp(40rem,calc(100svh-7rem),54rem)] ${dragging ? 'cursor-grabbing' : overPoster ? 'cursor-pointer' : 'cursor-grab'}`}
                >
                    {/* the small, soft light just right of centre */}
                    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_58%_40%,rgb(255_238_218/0.2),rgb(255_238_218/0.05)_5%,transparent_13%),radial-gradient(ellipse_42%_50%_at_58%_40%,rgb(249_134_16/0.1),transparent_72%)] max-sm:bg-[radial-gradient(circle_at_55%_36%,rgb(255_238_218/0.18),rgb(255_238_218/0.04)_8%,transparent_20%),radial-gradient(ellipse_70%_45%_at_55%_36%,rgb(249_134_16/0.1),transparent_72%)]" />

                    {moving ? (
                        <div aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
                            {near && (
                                <Suspense fallback={null}>
                                    <OrbitScene
                                        posters={workPosters}
                                        offset={offset}
                                        hidden={open}
                                        onPick={(index) => openStudy(index, null)}
                                        onHover={setOverPoster}
                                        onFeaturedRect={setRect}
                                        onReady={() => setReady(true)}
                                        fallback={null}
                                    />
                                </Suspense>
                            )}
                        </div>
                    ) : (
                        <StillPosters featured={featured} onChoose={(index) => { setAnnounce(true); go(target.current + shortest(featured, index)); }} />
                    )}

                    {/* the edges fall away into the dark */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_30px_rgb(10_8_10/0.85)]" />

                    <h2 id="selected-work-title" className={`${display} pointer-events-none absolute top-6 left-5 z-10 text-[clamp(2rem,4.4vw,4rem)] leading-[0.95] sm:top-8 sm:left-8 lg:top-10 lg:left-10`}>
                        {selectedWork.title}
                    </h2>

                    {/* the featured poster: in the orbit an invisible button laid exactly over it, in the still gallery the picture itself */}
                    <button
                        ref={featuredButton}
                        type="button"
                        aria-label={`${selectedWork.open}: ${study.client}, ${poster.title}`}
                        onClick={(event) => openStudy(featured, event.currentTarget)}
                        style={moving && rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : undefined}
                        className={`absolute z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-uk-cream ${
                            moving
                                ? rect ? '' : 'top-[18%] left-[8%] h-[60%] w-[34%] max-sm:left-[17%] max-sm:w-[66%]'
                                : 'top-[17%] left-[7%] h-[58%] w-auto aspect-[3/4] max-sm:left-1/2 max-sm:-translate-x-1/2 sm:h-[64%]'
                        }`}
                    >
                        {!moving && (
                            <img
                                src={poster.image.src}
                                alt=""
                                width={poster.image.width}
                                height={poster.image.height}
                                style={{ objectPosition: crop(poster), boxShadow: `0 0 0 1px ${accent(poster)}, 0 30px 60px -20px rgb(0 0 0 / 0.9)` }}
                                className="size-full object-cover"
                            />
                        )}
                    </button>

                    {/* the caption stays put on a dark scrim, so it reads over the brightest picture */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[46%] bg-[linear-gradient(to_top,rgb(16_13_16/0.94)_22%,rgb(16_13_16/0.7)_55%,transparent)] sm:h-[42%]" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
                        <div className="pointer-events-auto max-w-[27rem] [text-shadow:0_1px_18px_rgb(16_13_16/0.9)]">
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.div
                                    key={poster.id}
                                    aria-live={announce ? 'polite' : 'off'}
                                    aria-atomic="true"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: reduced ? 0 : 0.22, ease: 'easeOut' }}
                                >
                                    <p className="text-[14px] font-medium text-uk-fog tabular-nums sm:text-[15px]">
                                        <span style={{ color: accent(poster) }}>{String(featured + 1).padStart(2, '0')}</span> / {String(N).padStart(2, '0')}
                                        <span className="px-2" aria-hidden="true">·</span>{poster.title}
                                    </p>
                                    <p className={`${display} mt-2 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.02] text-uk-cream`}>{study.client}</p>
                                    <p className="mt-2 text-[16px] leading-[1.5] text-pretty text-uk-cream/85 sm:text-[17px]">{poster.description}</p>
                                </motion.div>
                            </AnimatePresence>
                            <button type="button" onClick={(event) => openStudy(featured, event.currentTarget)} className={`mt-2 text-[17px] text-uk-cream ${textLink}`}>
                                {selectedWork.open}<span aria-hidden="true">&nbsp;→</span><span className="sr-only">: {study.client}, {poster.title}</span>
                            </button>
                        </div>

                        <div className="pointer-events-auto flex shrink-0 gap-2">
                            <button type="button" aria-label={selectedWork.previous} onClick={() => step(-1)} className={control}>
                                <Arrow flip />
                            </button>
                            {moving && (
                                <button type="button" aria-label={stopped ? selectedWork.play : selectedWork.pause} onClick={() => setStopped(!stopped)} className={control}>
                                    {stopped ? (
                                        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-current"><path d="M6 4l10 6-10 6z" /></svg>
                                    ) : (
                                        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-current"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" /></svg>
                                    )}
                                </button>
                            )}
                            <button type="button" aria-label={selectedWork.next} onClick={() => step(1)} className={control}>
                                <Arrow />
                            </button>
                        </div>
                    </div>
                </motion.div>

                {open !== null && (
                    <CaseStudy
                        poster={workPosters[open]}
                        from={flight}
                        fly={!reduced}
                        closing={closing}
                        onBack={() => setClosing(true)}
                        home={() => featuredButton.current?.getBoundingClientRect() ?? null}
                        onClosed={closed}
                    />
                )}
            </div>
        </Panel>
    );
}

function Arrow({ flip = false }: { flip?: boolean }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-5 fill-none stroke-current stroke-2 ${flip ? 'rotate-180' : ''}`}>
            <path d="M3 10h13M10.5 4.5 16 10l-5.5 5.5" />
        </svg>
    );
}

/** Without WebGL, or with reduced motion: the featured poster large, with its two neighbours small beside it. */
function StillPosters({ featured, onChoose }: { featured: number; onChoose: (index: number) => void }) {
    const neighbours = [
        { index: mod(featured + 1), place: 'top-[15%] left-[47%] h-[36%] max-sm:left-auto max-sm:top-[24%] max-sm:right-[-12%] max-sm:h-[26%]' },
        { index: mod(featured - 1), place: 'top-[38%] right-[9%] h-[34%] max-sm:top-[30%] max-sm:right-auto max-sm:left-[-12%] max-sm:h-[24%]' },
    ];
    return (
        <>
            {neighbours.map(({ index, place }) => {
                const poster = workPosters[index];
                return (
                    <button
                        key={`${index}-${place}`}
                        type="button"
                        aria-label={`${studyOf(poster).client}, ${poster.title}`}
                        onClick={() => onChoose(index)}
                        className={`absolute aspect-[3/4] opacity-55 hover:opacity-80 ${place} ${focusRing} ${quick} transition-opacity`}
                    >
                        <img src={poster.image.src} alt="" loading="lazy" style={{ objectPosition: crop(poster), boxShadow: `0 0 0 1px ${accent(poster)}` }} className="size-full object-cover" />
                    </button>
                );
            })}
        </>
    );
}

/** One project's case study, in place of the stage: its picture on one side, what we changed and the result on the other. */
function CaseStudy({ poster, from, fly, closing, onBack, home, onClosed }: {
    poster: WorkPoster;
    /** where the picture was on screen when it was chosen */
    from: Rect | null;
    fly: boolean;
    closing: boolean;
    onBack: () => void;
    /** where the picture goes back to */
    home: () => Rect | null;
    onClosed: () => void;
}) {
    const study = studyOf(poster);
    const [scope, run] = useAnimate();
    const picture = useRef<HTMLDivElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    // fly the chosen poster from its place in the orbit to its place here, then bring in the words
    useLayoutEffect(() => {
        heading.current?.focus({ preventScroll: true });
        const el = picture.current;
        if (!fly || !from || !el) return;
        const to = el.getBoundingClientRect();
        run(el, { x: [from.left - to.left, 0], y: [from.top - to.top, 0], scaleX: [from.width / to.width, 1], scaleY: [from.height / to.height, 1] }, { duration: 0.8, ease: [0.3, 0, 0.1, 1] });
        run('[data-reveal]', { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, delay: 0.35, ease: 'easeOut' });
    }, [fly, from, run]);

    // and back again
    useEffect(() => {
        if (!closing) return;
        const el = picture.current;
        const to = home();
        if (!fly || !el || !to) {
            onClosed();
            return;
        }
        const at = el.getBoundingClientRect();
        run('[data-reveal]', { opacity: 0 }, { duration: 0.2 });
        run(el, { x: to.left - at.left, y: to.top - at.top, scaleX: to.width / at.width, scaleY: to.height / at.height }, { duration: 0.7, ease: [0.5, 0, 0.15, 1] }).then(onClosed);
    }, [closing, fly, home, onClosed, run]);

    const hidden = fly && from ? { opacity: 0 } : undefined;
    const rule = 'border-t border-uk-cream/15 pt-6 lg:pt-7';

    return (
        <article
            ref={scope}
            inert={closing}
            aria-labelledby="work-study-title"
            onKeyDown={(event) => { if (event.key === 'Escape') onBack(); }}
            className="relative z-10 px-5 pt-6 pb-12 [grid-area:1/1] sm:px-8 lg:px-10 lg:pt-10 lg:pb-14"
        >
            <button data-reveal style={hidden} type="button" onClick={onBack} className={`inline-flex min-h-12 items-center gap-2.5 border border-uk-cream/30 px-4 text-[16px] font-semibold text-uk-cream hover:border-uk-cream hover:bg-uk-cream/10 ${focusRing} ${quick}`}>
                <Arrow flip />{selectedWork.back}
            </button>

            <div className="mt-7 grid gap-y-8 lg:mt-9 lg:grid-cols-12 lg:gap-x-6">
                <figure className="min-w-0 lg:col-span-5">
                    <div ref={picture} style={{ transformOrigin: '0 0', boxShadow: `0 0 0 1px ${accent(poster)}` }} className="relative mx-auto aspect-[3/4] w-full max-w-[30rem] lg:mx-0">
                        <img src={poster.image.src} alt={poster.image.alt} width={poster.image.width} height={poster.image.height} style={{ objectPosition: crop(poster) }} className="size-full object-cover" />
                    </div>
                    <figcaption data-reveal style={hidden} className="mt-3 text-[15px] leading-snug text-uk-fog">{poster.title}</figcaption>
                </figure>

                <div className="min-w-0 lg:col-span-6 lg:col-start-7">
                    <h3 ref={heading} id="work-study-title" tabIndex={-1} data-reveal style={hidden} className={`${display} text-[clamp(2.25rem,4.6vw,4rem)] leading-[0.98] outline-none`}>{study.client}</h3>
                    <p data-reveal style={hidden} className={`mt-4 max-w-[36rem] text-pretty text-uk-cream/85 ${body}`}>{poster.description}</p>

                    <section data-reveal style={hidden} className={`mt-8 lg:mt-10 ${rule}`}>
                        <h4 className="text-[15px] font-medium text-uk-fog">{selectedWork.changed}</h4>
                        <p className={`mt-2 max-w-[38rem] text-pretty ${body}`}>{study.changed}</p>
                        <a href={study.live.href} target="_blank" rel="noopener" className={`mt-1 text-[16px] ${textLink}`}>
                            {study.live.label}<span aria-hidden="true">&nbsp;↗</span><span className="sr-only"> (opens in a new tab)</span>
                        </a>
                    </section>

                    <section data-reveal style={hidden} className={`mt-7 lg:mt-8 ${rule}`}>
                        <h4 className="text-[15px] font-medium text-uk-fog">{selectedWork.result}</h4>
                        <p className="mt-2 max-w-[36rem] text-[18px] leading-snug font-medium text-balance lg:text-[20px]">{study.metric}</p>
                        {study.figures && <Figures figures={study.figures} size="small" className="mt-5" />}
                        <p className={`mt-5 max-w-[38rem] text-pretty ${body}`}>{study.summary}</p>
                    </section>

                    <div data-reveal style={hidden} className="mt-8 lg:mt-10">
                        <EnquiryLink />
                    </div>
                </div>
            </div>
        </article>
    );
}
