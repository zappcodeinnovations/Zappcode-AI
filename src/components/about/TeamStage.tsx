import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Crown, Code, PenTool, Star, Users, Lightbulb, Settings, TrendingUp } from 'lucide-react';
import { useStepScroll } from './useStepScroll';
import founderImg from '../../assets/founder-cutout.webp';
import coFounderImg from '../../assets/cofounder-cutout.webp';
import enggTeamImg from '../../assets/engg-team-five.webp';
import productTeamImg from '../../assets/product-team.png';

// One pinned frame for the whole team, photo and words changing sides at every step. Scrolling swaps the founders, engineering and product in the same spot,
// each one's words typing themselves in, and only after the last one does the page move on to the footer.

const people = [
    {
        name: 'Sanjog Meshram', role: 'Founder & CEO', image: founderImg, cutout: true, tone: '#2563EB', RoleIcon: Crown, FactIcon: Star,
        text: "Guiding the vision, strategy, and execution behind Zappcode's mission to democratize AI for every enterprise.",
        fact: '10+ Years in Tech Leadership', sub: 'Founder & CEO. Builder. Visionary.',
        tags: [{ label: 'Vision', at: 'left-[6%] top-[24%]' }, { label: 'Strategy', at: 'right-[6%] top-[38%]' }, { label: 'Execution', at: 'left-[9%] top-[64%]' }],
    },
    {
        name: 'Rashmi Joshi', role: 'Co-Founder & COO', image: coFounderImg, cutout: true, tone: '#DB2777', RoleIcon: Settings, FactIcon: TrendingUp,
        text: 'Operations expert focused on turning AI into real-world business impact.',
        fact: 'Turning AI into Business Impact', sub: 'AI Innovation. Impact. Growth.',
        tags: [{ label: 'AI Innovation', at: 'left-[4%] top-[24%]' }, { label: 'Impact', at: 'right-[6%] top-[38%]' }, { label: 'Growth', at: 'left-[9%] top-[64%]' }],
    },
    {
        name: 'Engineering Team', role: 'AI & Platform', image: enggTeamImg, cutout: true, group: true, tone: '#EA580C', RoleIcon: Code, FactIcon: Users,
        text: 'Building robust AI platforms and models that turn complex data into real-time business intelligence.',
        fact: 'Experts in ML, Data & Cloud', sub: 'Scalable. Reliable. Future-ready.',
        tags: [],
        // one tag per person, left to right, scattered off their faces; x and y are the tag's centre in % of the photo
        roles: [{ label: 'Social Media', x: 12.5, y: 55 }, { label: 'Editor', x: 31, y: 10 }, { label: 'Frontend', x: 49, y: 81 }, { label: 'Full Stack', x: 68, y: 8 }, { label: 'Backend', x: 89, y: 63 }],
    },
    {
        name: 'Product Team', role: 'Design & Research', image: productTeamImg, cutout: false, tone: '#0E8FA0', RoleIcon: PenTool, FactIcon: Lightbulb,
        text: 'Crafting intuitive experiences that simplify complex workflows and empower every decision.',
        fact: 'Human-Centered Design', sub: 'Intuitive. Impactful. Engaging.',
        tags: [{ label: 'Intuitive', at: 'right-[7%] top-[14%]' }, { label: 'Impactful', at: 'right-[10%] bottom-[13%]' }, { label: 'Engaging', at: 'left-[5%] bottom-[10%]' }],
    },
];

type Person = (typeof people)[number];

const EASE = [0.23, 1, 0.32, 1] as const;

// Soft edges, so a photo ends in the page instead of in a rectangle. On wide screens the side facing the words melts too.
const PHOTO_FADE = '[mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_72%,transparent)] md:[mask-composite:intersect]';
const FADE_RIGHT = 'md:[mask-image:linear-gradient(to_left,transparent,#000_22%),linear-gradient(to_bottom,transparent,#000_18%,#000_74%,transparent)]';
const FADE_LEFT = 'md:[mask-image:linear-gradient(to_right,transparent,#000_22%),linear-gradient(to_bottom,transparent,#000_18%,#000_74%,transparent)]';

/** Milliseconds per character for the name, role, description, fact and tagline. */
const SPEEDS = [48, 26, 13, 18, 12];

/** The full text is always laid out; the part not typed yet is only see-through, so no line ever jumps. */
function Typing({ text, typed }: { text: string; typed: number }) {
    const n = Math.min(Math.max(typed, 0), text.length);
    return (
        <>
            {text.slice(0, n)}
            {typed >= 0 && typed < text.length && (
                <span className="relative"><span className="absolute left-0 top-[0.1em] h-[1em] w-[2px] bg-current" /></span>
            )}
            <span className="opacity-0">{text.slice(n)}</span>
        </>
    );
}

function TypedDetails({ person, play, reduce }: { person: Person; play: boolean; reduce: boolean }) {
    const parts = [person.name, person.role, person.text, person.fact, person.sub];
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    const [count, setCount] = useState(0);
    const { RoleIcon, FactIcon, tone } = person;

    useEffect(() => {
        if (!play || reduce) return;
        const lengths = [person.name, person.role, person.text, person.fact, person.sub].map((part) => part.length);
        let frame = 0;
        let start: number | null = null;
        const tick = (now: number) => {
            start ??= now + 250; // let the photo arrive first
            let left = Math.max(now - start, 0);
            let typed = 0;
            for (let i = 0; i < lengths.length; i++) {
                const n = Math.min(lengths[i], Math.floor(left / SPEEDS[i]));
                typed += n;
                if (n < lengths[i]) break;
                left -= lengths[i] * SPEEDS[i];
            }
            setCount(typed);
            if (typed < lengths.reduce((a, b) => a + b, 0)) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [play, reduce, person]);

    const shown = reduce ? total : count;
    // how far the typing has got inside each part; the last part keeps no caret once it is done
    const at = parts.map((_, i) => shown - parts.slice(0, i).reduce((sum, part) => sum + part.length, 0));
    const live = (i: number) => (at[i] > parts[i].length ? parts[i].length : i > 0 && at[i] === 0 && at[i - 1] <= parts[i - 1].length ? -1 : at[i]);
    const appear = (on: boolean) => `transition-opacity duration-300 ${on ? 'opacity-100' : 'opacity-0'}`;

    return (
        <div>
            <h3 className="text-[27px] font-bold leading-[1.1] tracking-tight text-slate-900 md:text-[32px] lg:text-[42px] xl:text-[56px]"><Typing text={person.name} typed={live(0)} /></h3>
            <p className="mt-2 flex items-center gap-2 text-[14px] font-semibold md:mt-3 lg:text-[17px]" style={{ color: tone }}>
                <RoleIcon className={`h-[18px] w-[18px] shrink-0 ${appear(at[1] > 0)}`} strokeWidth={2.4} />
                <span><Typing text={person.role} typed={live(1)} /></span>
            </p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600 md:mt-4 lg:mt-5 lg:text-[17px] xl:text-[20px]"><Typing text={person.text} typed={live(2)} /></p>
            <span className={`mt-4 block h-px origin-left transition-transform duration-700 lg:mt-8 ${at[3] > 0 ? 'scale-x-100' : 'scale-x-0'}`} style={{ background: `linear-gradient(to right, ${tone}, ${tone}00)` }} />
            <div className="mt-4 flex items-center gap-3 lg:mt-5 lg:gap-4">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white lg:h-12 lg:w-12 ${appear(at[3] > 0)}`} style={{ background: tone }}>
                    <FactIcon className="h-[19px] w-[19px] lg:h-[21px] lg:w-[21px]" />
                </span>
                <div>
                    <p className="text-[14px] font-semibold text-slate-900 lg:text-[16px]"><Typing text={person.fact} typed={live(3)} /></p>
                    <p className="text-[12.5px] text-slate-500 lg:text-[14px]"><Typing text={person.sub} typed={live(4)} /></p>
                </div>
            </div>
        </div>
    );
}

function Orbit({ className, spin, dashed, tone, children }: { className: string; spin: string; dashed?: boolean; tone: string; children: ReactNode }) {
    return (
        <span className={`absolute left-1/2 top-[48%] aspect-square -translate-x-1/2 -translate-y-1/2 ${className}`}>
            <span className={`relative block h-full w-full rounded-full border motion-reduce:animate-none ${dashed ? 'border-dashed' : ''} ${spin}`} style={{ borderColor: `${tone}3A` }}>
                {children}
            </span>
        </span>
    );
}

/** Where a person's picture is: on show, already scrolled past (above) or still to come (below). */
type Place = 'show' | 'above' | 'below';

/** `flip` puts the photo on the right and the words on the left. */
function Picture({ person, place, flip, reduce }: { person: Person; place: Place; flip: boolean; reduce: boolean }) {
    const { tone } = person;
    const away = (y: number) => ({ opacity: 0, y: reduce ? 0 : y, scale: reduce ? 1 : 0.96, transition: { duration: 0.3, ease: EASE }, transitionEnd: { visibility: 'hidden' as const } });
    const layer: Variants = {
        above: away(-90),
        below: away(90),
        show: { opacity: 1, y: 0, scale: 1, visibility: 'visible', transition: { duration: 0.8, delay: 0.3, ease: EASE } },
    };
    const gone = { opacity: 0, scale: reduce ? 1 : 0.9 };
    const pop: Variants = {
        above: gone,
        below: gone,
        show: (n: number) => ({ opacity: 1, scale: 1, transition: { delay: 0.45 + n * 0.14, duration: 0.45, ease: EASE } }),
    };

    return (
        <motion.div initial="below" animate={place} variants={layer} className={`absolute inset-0 md:w-1/2 ${flip ? 'md:left-1/2' : ''}`}>
            <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 aspect-square h-[140%] -translate-x-1/2 -translate-y-1/2 animate-[glow-pulse_7s_ease-in-out_infinite] rounded-full motion-reduce:animate-none"
                style={{ background: `radial-gradient(closest-side, ${person.group ? '#94A3B833' : `${tone}${person.cutout ? '52' : '2B'}`}, transparent)` }}
            />
            <span aria-hidden="true">
                <Orbit tone={tone} className="h-[86%]" spin="animate-[ring-spin_28s_linear_infinite]">
                    <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: tone, boxShadow: `0 2px 12px ${tone}` }} />
                </Orbit>
                <Orbit tone={tone} dashed className="h-full md:h-[110%]" spin="animate-[ring-spin_46s_linear_infinite_reverse]">
                    <span className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 translate-x-1/2 rounded-full" style={{ background: tone }} />
                    <span className="absolute bottom-[14.6%] left-[14.6%] h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full" style={{ background: tone }} />
                </Orbit>
            </span>

            <div className="absolute inset-0">
                {person.group ? (
                    // a wide cutout of several people: the box is the photo itself, so its short fades land on the cut edges on every screen
                    <div className="absolute inset-0 flex items-end justify-center [container-type:size] md:items-center">
                        <div className="relative aspect-[1677/938] w-[min(100cqw,100cqh*1677/938)]">
                            <img src={person.image} alt={person.name} loading="lazy" decoding="async" className="h-full w-full [mask-composite:intersect] [mask-image:linear-gradient(to_left,transparent,#000_3%),linear-gradient(to_bottom,#000_86%,transparent)]" />
                            {person.roles?.map((role, n) => (
                                <motion.span key={role.label} variants={pop} custom={n} className="absolute z-10 w-max" style={{ left: `${role.x}%`, top: `${role.y}%` }}>
                                    <span className="block -translate-x-1/2 -translate-y-1/2">
                                        <span
                                            className="flex animate-[float_6s_ease-in-out_infinite] items-center gap-1 whitespace-nowrap rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-800 shadow-[0_8px_22px_rgba(15,23,42,0.14)] motion-reduce:animate-none @min-[600px]:gap-1.5 @min-[600px]:px-3 @min-[600px]:py-1.5 @min-[600px]:text-[11.5px] @min-[850px]:gap-2 @min-[850px]:px-4 @min-[850px]:py-2 @min-[850px]:text-[13.5px]"
                                            style={{ animationDelay: `${n * -1.3}s` }}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full @min-[850px]:h-2 @min-[850px]:w-2" style={{ background: tone }} />
                                            {role.label}
                                        </span>
                                    </span>
                                </motion.span>
                            ))}
                        </div>
                    </div>
                ) : person.cutout ? (
                    <img src={person.image} alt={person.name} loading="lazy" decoding="async" className="absolute inset-x-0 bottom-0 h-[96%] w-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_66%,transparent_97%)]" />
                ) : (
                    <div className="absolute inset-0 flex items-center">
                        <div className="relative aspect-[5/4] max-h-full w-full md:aspect-auto md:h-full">
                            <img src={person.image} alt={person.name} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full scale-[1.05] object-cover object-center ${PHOTO_FADE} ${flip ? FADE_LEFT : FADE_RIGHT}`} />
                        </div>
                    </div>
                )}
            </div>

            {person.tags.map((tag, n) => (
                <motion.span key={tag.label} variants={pop} custom={n} className={`absolute z-10 ${tag.at}`}>
                    <span
                        className="flex animate-[float_6s_ease-in-out_infinite] items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-800 shadow-[0_8px_22px_rgba(15,23,42,0.12)] motion-reduce:animate-none lg:px-4 lg:py-2 lg:text-[13.5px]"
                        style={{ animationDelay: `${n * -2.1}s` }}
                    >
                        <span className="h-1.5 w-1.5 rounded-full lg:h-2 lg:w-2" style={{ background: tone }} />
                        {tag.label}
                    </span>
                </motion.span>
            ))}
        </motion.div>
    );
}

export default function TeamStage() {
    const trackRef = useRef<HTMLElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion() ?? false;
    const seen = useInView(frameRef, { once: true, amount: 0.45 });
    const [active, setActive] = useState(0);
    const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
    const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
    // the dots sit evenly spaced, so the line has to reach half a space past the progress
    const drawn = useTransform(fill, (v) => `inset(0 0 ${(1 - (0.5 + Math.min(Math.max(v, 0), 1) * (people.length - 1)) / people.length) * 100}% 0)`);

    useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(people.length - 1, Math.max(0, Math.round(v * (people.length - 1))))));
    const goTo = useStepScroll(trackRef, people.length, reduce);

    // the words move like the photos: up and out once passed, in from below when their turn comes
    const swap: Variants = {
        above: { opacity: 0, y: reduce ? 0 : -36, filter: reduce ? 'blur(0px)' : 'blur(6px)', transition: { duration: 0.3, ease: EASE }, transitionEnd: { visibility: 'hidden' } },
        below: { opacity: 0, y: reduce ? 0 : 36, filter: reduce ? 'blur(0px)' : 'blur(6px)', transition: { duration: 0.3, ease: EASE }, transitionEnd: { visibility: 'hidden' } },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', visibility: 'visible', transition: { duration: 0.55, delay: 0.3, ease: EASE } },
    };
    const placeOf = (i: number): Place => (!seen || i > active ? 'below' : i < active ? 'above' : 'show');

    useEffect(() => {
        if (!seen) return;
        people.forEach((person) => {
            const img = new Image();
            img.src = person.image;
            img.decode().catch(() => {}); // a photo that fails here still loads in its <img>
        });
    }, [seen]);

    const dot = (person: Person, i: number) => (
        <button key={person.name} type="button" onClick={() => goTo(i)} aria-label={`Show ${person.name}`} aria-current={active === i} className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full">
            <span
                className={`h-4 w-4 rounded-full border-[3px] transition-[transform,background-color,box-shadow] duration-300 ${active === i ? 'scale-110' : 'scale-90 bg-white'}`}
                style={{ borderColor: person.tone, background: active === i ? person.tone : undefined, boxShadow: active === i ? `0 0 0 7px ${person.tone}26` : 'none' }}
            />
        </button>
    );

    return (
        <section ref={trackRef} className="relative h-[400svh] bg-[#F8FAFC]">
            <div ref={frameRef} className="sticky top-0 flex h-svh flex-col overflow-hidden pt-16 md:pt-20">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(15,23,42,0.11)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_86%,transparent)]" />

                <div className="relative z-10 shrink-0 px-6 text-center">
                    <p className="mb-1 text-[12px] font-bold uppercase tracking-widest text-blue-600 md:mb-3 md:text-sm [@media(max-height:700px)]:hidden">The Team</p>
                    <h2 className="text-[24px] font-bold leading-tight text-slate-900 md:text-[40px]">The People Behind Zappcode</h2>
                </div>

                {/* every person in full for screen readers, whatever the frame is showing */}
                <ul className="sr-only">
                    {people.map((person) => (
                        <li key={person.name}>{`${person.name}, ${person.role}. ${person.text} ${person.fact}. ${person.sub}`}</li>
                    ))}
                </ul>

                <div className="relative flex min-h-0 flex-1 flex-col pb-2 md:pb-6">
                    <div className="relative min-h-0 flex-1">
                        {people.map((person, i) => (
                            <Picture key={person.name} person={person} place={placeOf(i)} flip={i % 2 === 1} reduce={reduce} />
                        ))}
                    </div>

                    {/* on wide screens the words lie over the photo area, each person's on the side their photo leaves free */}
                    <div className="relative mx-auto flex w-full max-w-[680px] shrink-0 flex-col justify-center px-6 md:absolute md:inset-0 md:bottom-6 md:max-w-none md:px-0">
                        {/* all of them are always here, stacked, so the words can never fall out of step with the photo */}
                        <div aria-hidden="true" className="grid md:block">
                            {people.map((person, i) => (
                                <motion.div key={person.name} initial="below" animate={placeOf(i)} variants={swap} className={`[grid-area:1/1] md:absolute md:inset-y-0 md:flex md:w-1/2 md:items-center ${i % 2 === 1 ? 'md:left-0' : 'md:right-0'}`}>
                                    <div className="md:mx-auto md:w-full md:max-w-[680px] md:px-8 lg:px-14 xl:px-16">
                                        <TypedDetails person={person} play={seen && active === i} reduce={reduce} />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                        <div className="-ml-3.5 mt-1 flex md:hidden">{people.map(dot)}</div>
                    </div>

                    {/* the circuit line: it fills with the scroll, and its three points jump to a person */}
                    <div className="absolute inset-y-8 left-1/2 z-10 hidden w-11 -translate-x-1/2 md:block">
                        <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-slate-200">
                            <motion.span className="block h-full w-full" style={{ clipPath: drawn, background: `linear-gradient(to bottom, ${people.map((person) => person.tone).join(', ')})` }} />
                        </span>
                        <div className="relative flex h-full flex-col items-center justify-around">{people.map(dot)}</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
