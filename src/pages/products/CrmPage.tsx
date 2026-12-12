import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronRight, GraduationCap, Play, Stethoscope, X } from 'lucide-react';
import { ProductShell, container, primaryButton } from '../../components/ProductSections';
import CrmPreview from '../../components/crm/CrmPreview';
import DemoShowcase from '../../components/DemoShowcase';
import { CrmDemo } from '../../components/ProductDemos';
import LeadFlow from '../../components/crm/LeadFlow';
import SetupSteps from '../../components/crm/SetupSteps';
import useSeo from '../../components/useSeo';
import { closing, demoVideo, features, flow, hero, providedFor, seo, setup, whatIs, why } from '../../data/crmContent';

// ZappKode CRM product page. All of its words come from data/crmContent.

const title = 'text-balance font-display text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1] text-[#0B1030]';
const tones = ['#EA580C', '#2563EB', '#7C3AED', '#0E7490'];
const tone = (i: number) => tones[i % tones.length];

function Intro({ heading, text }: { heading: string; text?: string }) {
    return (
        <div className="mx-auto mb-8 max-w-5xl text-center md:mb-10">
            <h2 className={title}>{heading}</h2>
            {text && <p className="mx-auto mt-3 max-w-3xl text-pretty text-[17px] leading-relaxed text-slate-600">{text}</p>}
        </div>
    );
}

export default function CrmPage() {
    useSeo(seo.title, seo.description);

    return (
        <MotionConfig reducedMotion="user">
        <ProductShell>
            {/* Hero */}
            <section className="relative overflow-hidden bg-[#F8FAFC] bg-[radial-gradient(48rem_32rem_at_85%_30%,rgba(37,99,235,0.12),transparent),radial-gradient(36rem_28rem_at_0%_100%,rgba(249,115,22,0.12),transparent)] pb-12 pt-[5.25rem] md:pb-14 md:pt-[5.5rem]">
                <motion.span aria-hidden="true" className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-orange-300/25 blur-3xl" animate={{ x: [0, 40, 0], y: [0, 24, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
                <motion.span aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-blue-300/25 blur-3xl" animate={{ x: [0, -36, 0], y: [0, -20, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} />
                <div className={`${container} grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]`}>
                    <div className="min-w-0">
                        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                            <Link to="/" className="hover:text-slate-900">Home</Link>
                            <ChevronRight size={14} aria-hidden="true" />
                            <span>Products</span>
                            <ChevronRight size={14} aria-hidden="true" />
                            <span aria-current="page" translate="no" className="font-semibold text-slate-900">{hero.name}</span>
                        </nav>
                        <p translate="no" className="mb-4 inline-block rounded-full border border-blue-100 bg-white px-4 py-1.5 text-[14px] font-bold text-blue-600 shadow-sm">{hero.name}</p>
                        <h1 className="mb-5 text-balance font-display text-[clamp(2.4rem,5vw,4.25rem)] leading-[1.05] text-[#0B1030]">
                            {hero.headline} <span className="text-gradient-brand">{hero.accent}</span>
                        </h1>
                        <p className="mb-8 max-w-xl text-pretty text-[18px] leading-relaxed text-slate-600">{hero.intro}</p>
                        <div className="flex flex-wrap items-center gap-4">
                            <Link to="/book-demo" className={primaryButton}>Book a Demo</Link>
                            <a href="#demo" className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B1030]/20 px-7 py-3 text-[15px] font-bold text-[#0B1030] transition-colors hover:bg-[#0B1030]/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
                                <Play size={16} aria-hidden="true" /> Watch the demo
                            </a>
                        </div>
                    </div>
                    <CrmPreview />
                </div>
            </section>

            {/* What is a CRM, and the demo video */}
            <DemoShowcase id="demo" src={demoVideo?.src} label="the ZappKode CRM demo">
                <div className="ai-float h-[210px] w-[340px] max-w-full [zoom:0.85] md:[zoom:1.05] lg:[zoom:1.25] xl:[zoom:1.6]">
                    <CrmDemo />
                </div>
                <p className="text-[13px] text-slate-400">The demo video is coming soon.</p>
            </DemoShowcase>

            <section className="bg-white py-12 md:py-16">
                <div className="mx-auto max-w-4xl px-6 text-center md:px-12 [&_li]:text-left">
                    <div>
                        <h2 className={`${title} mb-5`}>{whatIs.title}</h2>
                        {whatIs.text.map((paragraph) => (
                            <p key={paragraph} className="mb-4 text-pretty text-[17px] leading-relaxed text-slate-600">{paragraph}</p>
                        ))}
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-[22px] border-2 border-slate-200 bg-slate-50 p-5">
                                <p className="mb-3 text-[14px] font-bold text-slate-500">Without a CRM</p>
                                <ul className="space-y-2.5">
                                    {whatIs.without.map((line) => (
                                        <li key={line} className="flex items-start gap-2.5 text-[14.5px] leading-snug text-slate-600">
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500"><X size={12} strokeWidth={3} aria-hidden="true" /></span>
                                            {line}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="rounded-[22px] border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50 p-5">
                                <p className="mb-3 text-[14px] font-bold text-blue-700">With ZappKode CRM</p>
                                <ul className="space-y-2.5">
                                    {whatIs.withIt.map((line) => (
                                        <li key={line} className="flex items-start gap-2.5 text-[14.5px] font-medium leading-snug text-slate-800">
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
                                            {line}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* How an enquiry moves */}
            <section className="bg-[#F4F5FA] py-12 md:py-16">
                <div className={container}>
                    <Intro heading={flow.title} text={flow.text} />
                    <LeadFlow />
                </div>
            </section>

            {/* What is inside */}
            <section className="bg-white py-12 md:py-16">
                <div className={container}>
                    <Intro heading="Everything your team needs, in one place" />
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map(({ icon: Icon, title: name, text }, i) => (
                            <motion.li
                                key={name}
                                initial={{ opacity: 0, y: 28 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.3 }}
                                transition={{ duration: 0.5, delay: (i % 4) * 0.08, ease: [0.23, 1, 0.32, 1] }}
                                className="rounded-[22px] border-2 p-5 transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(15,23,42,0.1)]"
                                style={{ borderColor: `${tone(i)}33`, background: `linear-gradient(160deg, #fff 45%, ${tone(i)}14)` }}
                            >
                                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full text-white" style={{ background: tone(i), boxShadow: `0 10px 22px ${tone(i)}59` }}>
                                    <Icon size={22} aria-hidden="true" />
                                </span>
                                <h3 className="mb-2 font-display text-[1.35rem] leading-tight text-slate-900">{name}</h3>
                                <p className="text-pretty text-[14.5px] leading-relaxed text-slate-600">{text}</p>
                            </motion.li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Why Zappcode CRM */}
            <section className="bg-[#F4F5FA] py-12 md:py-16">
                <div className={container}>
                    <Intro heading={why.title} />
                    <ul className="grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
                        {why.reasons.map(({ icon: Icon, title: name, text }, i) => (
                            <motion.li
                                key={name}
                                className="flex gap-4"
                                initial={{ opacity: 0, x: -24 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.4 }}
                                transition={{ duration: 0.5, delay: (i % 3) * 0.1, ease: [0.23, 1, 0.32, 1] }}
                            >
                                <motion.span
                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                                    style={{ background: `${tone(i)}14`, color: tone(i) }}
                                    whileInView={{ rotate: [0, -10, 8, 0], scale: [1, 1.15, 1] }}
                                    viewport={{ once: true, amount: 0.8 }}
                                    transition={{ duration: 0.7, delay: 0.3 + (i % 3) * 0.1 }}
                                >
                                    <Icon size={23} aria-hidden="true" />
                                </motion.span>
                                <div>
                                    <h3 className="mb-1.5 text-[18px] font-bold text-slate-900">{name}</h3>
                                    <p className="text-pretty text-[15px] leading-relaxed text-slate-600">{text}</p>
                                </div>
                            </motion.li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* The CRM we provide: healthcare and academy */}
            <section className="bg-white py-12 md:py-16">
                <div className={container}>
                    <Intro heading={providedFor.title} text={providedFor.intro} />
                    <div className="grid gap-6 lg:grid-cols-2">
                        {[
                            { ...providedFor.healthcare, Icon: Stethoscope, colour: '#2563EB' },
                            { ...providedFor.academy, Icon: GraduationCap, colour: '#EA580C' },
                        ].map(({ name, for: audience, points, Icon, colour }) => (
                            <article
                                key={name}
                                className="rounded-[28px] border-2 bg-white p-6 md:p-7"
                                style={{ borderColor: `${colour}33`, background: `linear-gradient(160deg, #fff 50%, ${colour}12)` }}
                            >
                                <div className="mb-5 flex items-center gap-4">
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: colour, boxShadow: `0 12px 26px ${colour}55` }}>
                                        <Icon size={26} aria-hidden="true" />
                                    </span>
                                    <div>
                                        <h3 className="font-display text-[1.9rem] leading-none text-slate-900">CRM for {name}</h3>
                                        <p className="mt-1.5 text-[14.5px] text-slate-500">{audience}</p>
                                    </div>
                                </div>
                                <ul className="space-y-3">
                                    {points.map((point, n) => (
                                        <motion.li
                                            key={point}
                                            className="flex items-start gap-3 text-[15.5px] leading-snug text-slate-700"
                                            initial={{ opacity: 0, x: -16 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true, amount: 0.8 }}
                                            transition={{ duration: 0.4, delay: n * 0.09 }}
                                        >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white" style={{ background: colour }}>
                                                <Check size={12} strokeWidth={3.2} aria-hidden="true" />
                                            </span>
                                            {point}
                                        </motion.li>
                                    ))}
                                </ul>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Easy to set up */}
            <section className="bg-[#F4F5FA] py-12 md:py-16">
                <div className={container}>
                    <Intro heading={setup.title} text={setup.intro} />
                    <SetupSteps steps={setup.steps} />
                </div>
            </section>

            {/* Book a demo */}
            <section className="bg-white py-12 md:py-16">
                <div className={container}>
                    <div className="relative overflow-hidden rounded-[32px] bg-[#0B1030] bg-[radial-gradient(34rem_22rem_at_12%_0%,rgba(249,115,22,0.4),transparent),radial-gradient(34rem_24rem_at_95%_100%,rgba(37,99,235,0.55),transparent)] px-6 py-12 text-center text-white md:px-12 md:py-14">
                        <h2 className="mx-auto max-w-3xl text-balance font-display text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1]">{closing.title}</h2>
                        <p className="mx-auto mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-slate-200">{closing.text}</p>
                        <Link to="/book-demo" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#0B1030] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300">
                            Book a Demo <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>
        </ProductShell>
        </MotionConfig>
    );
}
