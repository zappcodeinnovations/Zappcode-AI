import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import { ArrowDown, Blocks, Code2, ExternalLink, Globe, GraduationCap, Mail, Megaphone, PenTool, Phone, Smartphone } from 'lucide-react';
import Lenis from 'lenis';
import office from '../assets/zappkode/office.webp';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import useSeo from '../components/useSeo';
import type { Stage } from '../components/zappkode/scene/stage';
import { courses, offices, openings, services, solutions, whatWeDo, zappkode } from '../data/zappkodeContent';

// ZappKode Solutions. A full-screen 3D office is built behind the text, one stage for every section.

// the 3D code is large, so the words are on screen while it loads
const OfficeScene = lazy(() => import('../components/zappkode/scene/OfficeScene'));

const CHAPTERS = [
    { id: 'about', label: 'About' },
    { id: 'what-we-do', label: 'What we do' },
    { id: 'services', label: 'Services' },
    { id: 'courses', label: 'Training' },
    { id: 'careers', label: 'Careers' },
    { id: 'location', label: 'Location' },
    { id: 'contact', label: 'Contact' },
];

const EASE = [0.23, 1, 0.32, 1] as const;
const group = { hidden: {}, shown: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } };
const item = {
    hidden: { opacity: 0, y: 28 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};
const word = { hidden: { y: '110%', rotate: 4 }, shown: { y: '0%', rotate: 0, transition: { duration: 0.85, ease: EASE } } };

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300';
const press = 'transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]';
const button = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold [text-shadow:none] ${press} ${focus}`;
const solid = `${button} bg-[#f97316] text-[#0b1030] hover:bg-[#fb8f3c]`;
const ghost = `${button} border border-white/35 text-white hover:border-white hover:bg-white/10`;
const textLink = `inline-flex min-h-11 items-center gap-2 font-semibold text-sky-300 underline-offset-4 hover:underline ${focus}`;
const lead = 'mt-4 max-w-[46ch] text-[16px] leading-[1.65] text-slate-200 lg:text-[17px]';

/** A headline whose words rise into place one after another. */
function Title({ id, text, size = 'text-[clamp(2.1rem,min(4.4vw,7.6svh),3.9rem)]', as = 'h2' }: { id: string; text: string; size?: string; as?: 'h1' | 'h2' }) {
    const Tag = as;
    return (
        <Tag id={id} aria-label={text} className={`font-display leading-[1.02] tracking-[-0.01em] ${size}`}>
            {text.split(' ').map((part, i) => (
                <span key={i} aria-hidden="true" className="mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0">
                    <motion.span variants={word} className="inline-block origin-bottom-left">{part}</motion.span>
                </span>
            ))}
        </Tag>
    );
}

const Rise = ({ className, children }: { className?: string; children: ReactNode }) => (
    <motion.div variants={item} className={className}>{children}</motion.div>
);

function Chapter({ index, children }: { index: number; children: ReactNode }) {
    const { id } = CHAPTERS[index];
    return (
        <section id={id} aria-labelledby={`${id}-title`}
            className={`flex flex-col justify-end px-3 pb-6 md:pb-20 lg:justify-center lg:px-12 lg:pb-[68px] lg:pt-[76px] ${index ? 'min-h-[125svh] lg:min-h-svh' : 'min-h-svh'}`}>
            <div className="mx-auto w-full max-w-[1360px]">
                <motion.div variants={group} initial="hidden" whileInView="shown" viewport={{ amount: 0.3 }}
                    className={`w-full p-2 [text-shadow:0_1px_3px_rgb(4_7_24/0.95),0_0_16px_rgb(4_7_24/0.85)] lg:max-w-[540px] lg:p-0 lg:[text-shadow:none] ${index % 2 ? 'lg:ml-auto lg:mr-32 lg:max-w-[500px] min-[1700px]:mr-0' : ''}`}>
                    {children}
                </motion.div>
            </div>
        </section>
    );
}

const SERVICE_ICONS = [Code2, Globe, Smartphone, PenTool, Megaphone, Blocks];
const TINTS = ['text-orange-300', 'text-sky-300', 'text-blue-300', 'text-cyan-300', 'text-amber-300', 'text-indigo-300'];

function Offices() {
    const [index, setIndex] = useState(0);
    const office_ = offices[index];
    return (
        <>
            <Rise className="mt-5 flex gap-2">
                {offices.map(({ city }, i) => (
                    <button key={city} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}
                        className={`min-h-11 rounded-full border px-5 text-[14px] font-bold ${press} ${focus} ${i === index ? 'border-white bg-white text-[#0b1030]' : 'border-white/35 text-white hover:border-white'}`}>
                        {city}
                    </button>
                ))}
            </Rise>
            <Rise>
                <p className="mt-4 text-[15px] leading-[1.65] text-slate-200">
                    <strong className="text-white">{office_.note}.</strong> {office_.address}
                </p>
            </Rise>
            <Rise className="mt-4 grid gap-3 sm:grid-cols-2">
                <iframe title={`Map of the ${office_.city} office`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(office_.address)}&output=embed`}
                    className="h-[170px] w-full rounded-2xl border border-white/15 bg-slate-800 lg:h-[200px]" />
                <img src={office} alt="The real ZappKode office, with its signboard" loading="lazy"
                    className="hidden h-[200px] w-full rounded-2xl border border-white/15 object-cover sm:block" />
            </Rise>
            <Rise className="mt-2">
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`ZappKode, ${office_.address}`)}`} target="_blank" rel="noreferrer" className={textLink}>
                    Open in Google Maps <ExternalLink size={15} aria-hidden="true" />
                </a>
            </Rise>
        </>
    );
}

/** Reads how far down the sections the page is, and hands it to the 3D scene. */
function useScroll3D(wrap: RefObject<HTMLDivElement | null>, still: boolean) {
    const stage = useRef<Stage>({ target: 0, scroll: 0, intro: 0, built: 0, night: 0, still });
    const [active, setActive] = useState(0);
    const [inView, setInView] = useState(true);

    useEffect(() => {
        stage.current.still = still;
    }, [still]);

    useEffect(() => {
        const measure = () => {
            const height = window.innerHeight;
            let total = 0;
            let current = 0;
            CHAPTERS.slice(1).forEach(({ id }, i) => {
                const top = document.getElementById(id)?.getBoundingClientRect().top ?? height;
                const progress = Math.min(1, Math.max(0, (height - top) / height));
                total += progress;
                if (progress > 0.5) current = i + 1;
            });
            stage.current.target = total;
            setActive(current);
            setInView((wrap.current?.getBoundingClientRect().bottom ?? height) > height * 0.75);
        };
        const frame = requestAnimationFrame(() => {
            // a link such as /about-zappkode#careers opens on that section
            document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
            measure();
        });
        window.addEventListener('scroll', measure, { passive: true });
        window.addEventListener('resize', measure);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', measure);
            window.removeEventListener('resize', measure);
        };
    }, [wrap]);

    return { stage, active, inView };
}

export default function AboutZappkodePage() {
    useSeo(zappkode.seo.title, zappkode.seo.description);
    const still = !!useReducedMotion();
    const wrap = useRef<HTMLDivElement>(null);
    const night = useRef<HTMLDivElement>(null);
    const { stage, active, inView } = useScroll3D(wrap, still);
    const textRight = active % 2 === 1;

    // the wheel and the trackpad glide instead of jumping a notch at a time
    const glide = useRef<Lenis | null>(null);
    useEffect(() => {
        if (still) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.09, prevent: (node) => !!node.closest('[role="dialog"], .fixed.inset-0') });
        glide.current = lenis;
        return () => {
            lenis.destroy();
            glide.current = null;
        };
    }, [still]);

    const go = (id: string) => {
        const section = document.getElementById(id);
        if (!section) return;
        if (glide.current) glide.current.scrollTo(section);
        else section.scrollIntoView();
    };

    return (
        <MotionConfig reducedMotion="user">
            <Navbar />
            <main className="bg-[#0b1030] text-white">
                <div ref={wrap} className="relative">
                    <div className="sticky top-0 h-svh w-full overflow-hidden">
                        {/* sunrise: the sun coming up behind the office, with night over it at the end */}
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,#1b3478_0%,#4a74c4_26%,#a9b4de_45%,#ffd2a6_60%,#ffab66_72%,#c8704a_84%,#5b3547_100%)]" />
                        <div className="absolute left-[68%] top-[63%] h-[120vmax] w-[120vmax] -translate-x-1/2 -translate-y-1/2 bg-[repeating-conic-gradient(rgba(255,226,170,0.16)_0deg_5deg,transparent_5deg_16deg)] [mask-image:radial-gradient(circle,black_0%,transparent_42%)]" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_63%,rgba(255,250,225,0.95)_0%,rgba(255,205,125,0.7)_8%,rgba(255,170,90,0.25)_19%,transparent_34%)]" />
                        <div ref={night} className="absolute inset-0 bg-[linear-gradient(180deg,#02040f_0%,#0b1030_42%,#1e2a6b_68%,#2a1c3f_100%)] opacity-0" />
                        <div className="absolute inset-0">
                            <Suspense fallback={null}>
                                <OfficeScene stage={stage} night={night} running={inView} />
                            </Suspense>
                        </div>
                        {/* shade behind whichever side the words are on */}
                        <div className={`pointer-events-none absolute inset-y-0 left-0 hidden w-[66%] bg-[linear-gradient(to_right,rgba(7,11,36,0.92)_0%,rgba(7,11,36,0.82)_32%,rgba(7,11,36,0.6)_54%,rgba(7,11,36,0.3)_74%,rgba(7,11,36,0.08)_90%,rgba(7,11,36,0)_100%)] transition-opacity duration-700 lg:block ${textRight ? 'opacity-0' : ''}`} />
                        <div className={`pointer-events-none absolute inset-y-0 right-0 hidden w-[66%] bg-[linear-gradient(to_left,rgba(7,11,36,0.92)_0%,rgba(7,11,36,0.82)_32%,rgba(7,11,36,0.6)_54%,rgba(7,11,36,0.3)_74%,rgba(7,11,36,0.08)_90%,rgba(7,11,36,0)_100%)] transition-opacity duration-700 lg:block ${textRight ? '' : 'opacity-0'}`} />
                        <div className={`pointer-events-none absolute inset-0 bg-[#070b24]/35 transition-opacity duration-500 lg:hidden ${active ? '' : 'opacity-0'}`} />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-[#070b24]/80 to-transparent" />
                    </div>

                    <div className="relative z-10 -mt-[100svh]">
                        <Chapter index={0}>
                            <Title as="h1" id="about-title" text="ZappKode Solutions Pvt." size="text-[clamp(2rem,9.2vw,3.6rem)] lg:text-[clamp(2.8rem,min(6.4vw,10.5svh),5.6rem)]" />
                            <Rise>
                                <p className="font-display text-[1.25rem] lg:text-[clamp(1.5rem,min(2.8vw,4.6svh),2.4rem)] italic text-[#ffb27a]">Your idea. Our code.</p>
                            </Rise>
                            <Rise>
                                <p className="mt-2 max-w-[46ch] text-[14px] leading-[1.6] text-slate-200 lg:mt-4 lg:text-[17px]">A software development company in Nagpur and Navi Mumbai, building websites, mobile apps and business software.</p>
                            </Rise>
                            <Rise className="mt-3 max-lg:[@media(max-height:700px)]:hidden lg:mt-5">
                                <dl className="grid grid-cols-3 gap-x-3 border-y border-white/15 py-2 lg:flex lg:gap-x-8 lg:py-3">
                                    {zappkode.facts.map(({ value, label }) => (
                                        <div key={label} className="flex flex-col-reverse">
                                            <dt className="text-[11px] leading-snug text-slate-300 lg:text-[13px]">{label}</dt>
                                            <dd className="font-display text-[26px] leading-none lg:text-[34px]">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </Rise>
                            <Rise className="mt-4 flex flex-wrap items-center gap-3 max-lg:[&>*]:px-5 max-lg:[&>*]:text-[14px] lg:mt-6">
                                <a href="mailto:sales@zappkode.com?subject=Project%20enquiry" className={solid}>Start a project</a>
                                <button type="button" onClick={() => go('what-we-do')} className={ghost}>
                                    See how it&apos;s built <ArrowDown size={16} className="motion-safe:animate-bounce" aria-hidden="true" />
                                </button>
                            </Rise>
                        </Chapter>

                        <Chapter index={1}>
                            <Title id="what-we-do-title" text="What we do" />
                            <ul className="mt-6 divide-y divide-white/15">
                                {whatWeDo.map(({ title, text }) => (
                                    <motion.li key={title} variants={item} className="py-4 [@media(max-height:720px)]:py-3">
                                        <h3 className="font-display text-[26px] text-[#ffb27a]">{title}</h3>
                                        <p className="mt-1 max-w-[46ch] leading-[1.65] text-slate-200">{text}</p>
                                    </motion.li>
                                ))}
                            </ul>
                        </Chapter>

                        <Chapter index={2}>
                            <Title id="services-title" text="Services and solutions" />
                            <ul className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                                {services.map(({ name, detail }, i) => {
                                    const Icon = SERVICE_ICONS[i];
                                    return (
                                        <motion.li key={name} variants={item} className="flex gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/30 lg:border-white/15 lg:bg-white/10">
                                                <Icon size={19} className={TINTS[i]} aria-hidden="true" />
                                            </span>
                                            <span>
                                                <h3 className="text-[15px] font-bold leading-snug">{name}</h3>
                                                <p className="mt-0.5 text-[13px] leading-[1.5] text-slate-300">{detail}</p>
                                            </span>
                                        </motion.li>
                                    );
                                })}
                            </ul>
                            <Rise>
                                <p className="mt-6 border-t border-white/15 pt-4 text-[15px] leading-[1.65] text-slate-200">
                                    We also set up <strong className="text-white">{solutions}</strong>.
                                </p>
                            </Rise>
                        </Chapter>

                        <Chapter index={3}>
                            <Title id="courses-title" text="Courses and training" />
                            <ul className="mt-6 divide-y divide-white/15">
                                {courses.map(({ name, text }, i) => {
                                    const Icon = i ? Megaphone : GraduationCap;
                                    return (
                                        <motion.li key={name} variants={item} className="flex gap-4 py-4">
                                            <Icon size={28} className={`mt-1 shrink-0 ${TINTS[i]}`} aria-hidden="true" />
                                            <span>
                                                <h3 className="text-[20px] font-bold">{name}</h3>
                                                <p className="mt-1 leading-[1.65] text-slate-200">{text}</p>
                                            </span>
                                        </motion.li>
                                    );
                                })}
                            </ul>
                            <Rise><p className={lead}>Ask us about current courses and batch dates.</p></Rise>
                            <Rise className="mt-5">
                                <a href="mailto:hr@zappkode.com?subject=Training%20enquiry" className={solid}>Ask about training</a>
                            </Rise>
                        </Chapter>

                        <Chapter index={4}>
                            <Title id="careers-title" text="Career opportunities" />
                            <Rise><p className={lead}>Open roles at our Nagpur office.</p></Rise>
                            {openings.map(({ kind, roles }) => (
                                <Rise key={kind} className="mt-4">
                                    <h3 className="text-[15px] font-bold text-[#ffb27a]">{kind}</h3>
                                    <ul className="mt-2 flex flex-wrap gap-2">
                                        {roles.map((role) => (
                                            <li key={role} className="rounded-full border border-white/35 lg:border-white/20 lg:bg-white/10 px-4 py-2 text-[14px] font-medium [@media(max-height:720px)]:px-3 [@media(max-height:720px)]:py-1 [@media(max-height:720px)]:text-[13px]">{role}</li>
                                        ))}
                                    </ul>
                                </Rise>
                            ))}
                            <Rise className="mt-5 flex flex-wrap gap-3">
                                <a href="mailto:hr@zappkode.com?subject=Job%20application" className={solid}>Email your resume</a>
                                <a href={zappkode.jobsPage} target="_blank" rel="noreferrer" className={ghost}>
                                    See all openings <ExternalLink size={15} aria-hidden="true" />
                                </a>
                            </Rise>
                        </Chapter>

                        <Chapter index={5}>
                            <Title id="location-title" text="Where to find us" />
                            <Offices />
                        </Chapter>

                        <Chapter index={6}>
                            <Title id="contact-title" text="Talk to us" />
                            <Rise><p className={lead}>The office is built. Your project can be next.</p></Rise>
                            <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
                                {zappkode.phones.map(({ label, href }) => (
                                    <motion.li key={href} variants={item}>
                                        <a href={href} className={`flex min-h-12 items-center gap-3 text-[20px] font-bold tabular-nums hover:text-[#ffb27a] ${focus}`}>
                                            <Phone size={18} className="text-orange-300" aria-hidden="true" /> {label}
                                        </a>
                                    </motion.li>
                                ))}
                            </ul>
                            <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                                {zappkode.emails.map(({ address, use }) => (
                                    <motion.li key={address} variants={item}>
                                        <a href={`mailto:${address}`} className={`flex min-h-14 items-center gap-3 hover:text-sky-300 ${focus}`}>
                                            <Mail size={18} className="shrink-0 text-sky-300" aria-hidden="true" />
                                            <span>
                                                <span className="block text-[15px] font-bold break-all">{address}</span>
                                                <span className="block text-[12px] text-slate-300">{use}</span>
                                            </span>
                                        </a>
                                    </motion.li>
                                ))}
                            </ul>
                            <Rise className="mt-4 flex flex-wrap gap-3">
                                <a href={zappkode.phones[0].href} className={solid}>Call us now</a>
                                <a href={zappkode.website} target="_blank" rel="noreferrer" className={ghost}>
                                    zappkode.com <ExternalLink size={15} aria-hidden="true" />
                                </a>
                            </Rise>
                        </Chapter>
                    </div>
                </div>

                {/* which part of the office is going up; also jumps between sections */}
                <nav aria-label="Sections of this page"
                    className={`fixed bottom-3 left-1/2 z-30 hidden w-max max-w-[96vw] -translate-x-1/2 rounded-full border border-white/15 bg-[#0b1030]/85 p-1 md:block transition-[opacity,visibility] duration-300 ${inView ? '' : 'invisible opacity-0'}`}>
                    <ol className="flex">
                        {CHAPTERS.map(({ id, label }, i) => (
                            <li key={id}>
                                <button type="button" onClick={() => go(id)} aria-label={label} aria-current={i === active ? 'step' : undefined}
                                    className={`relative flex min-h-9 items-center whitespace-nowrap px-3 text-[13px] font-semibold ${press} ${focus} rounded-full ${i === active ? 'text-[#0b1030]' : 'text-slate-200 hover:text-white'}`}>
                                    {i === active && <motion.span layoutId="chapter-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', duration: 0.45, bounce: 0.18 }} />}
                                    <span className="relative">{label}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </nav>
            </main>
            <Footer />
        </MotionConfig>
    );
}
