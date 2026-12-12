import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, ChevronRight, Play, X } from 'lucide-react';
import BrandName, { BrandText } from '../../components/BrandName';
import { DemandBanner } from '../../components/demand/DemandPreview';
import InsightCharts from '../../components/demand/InsightCharts';
import WhatIfDemo from '../../components/demand/WhatIfDemo';
import DemoShowcase from '../../components/DemoShowcase';
import { DemandDemo } from '../../components/ProductDemos';
import SetupSteps from '../../components/crm/SetupSteps';
import { ProductShell, container, primaryButton } from '../../components/ProductSections';
import useSeo from '../../components/useSeo';
import { closing, demoVideo, features, hero, how, insights, scenario, seo, whatIs, why } from '../../data/demandContent';

// ZappcodeAI+ product page. All of its words come from data/demandContent.

const heroBackground = 'bg-white';
const title = 'text-balance font-display text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1] text-[#0B1030]';
const tones = ['#2563EB', '#EA580C', '#7C3AED', '#0E7490'];
const tone = (i: number) => tones[i % tones.length];

function Intro({ heading, text }: { heading: ReactNode; text?: string }) {
    return (
        <div className="mx-auto mb-8 max-w-5xl text-center md:mb-10">
            <h2 className={title}>{heading}</h2>
            {text && <p className="mx-auto mt-3 max-w-3xl text-pretty text-[17px] leading-relaxed text-slate-600">{text}</p>}
        </div>
    );
}

export default function DemandAiPage() {
    useSeo(seo.title, seo.description);

    // the page never comes to rest half way between the banner and the headline: once the scrolling
    // stops inside the first screen, it settles on one of the two, in the direction it was heading
    useEffect(() => {
        let timer = 0;
        let last = window.scrollY;
        let down = true;
        const settle = () => {
            const full = window.innerHeight;
            const y = window.scrollY;
            if (y <= 4 || y >= full - 4 || y > full) return;
            const target = down ? (y > full * 0.1 ? full : 0) : (y < full * 0.9 ? 0 : full);
            window.scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        };
        const onScroll = () => {
            const y = window.scrollY;
            if (y !== last) down = y > last;
            last = y;
            window.clearTimeout(timer);
            timer = window.setTimeout(settle, 140);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => { window.removeEventListener('scroll', onScroll); window.clearTimeout(timer); };
    }, []);

    return (
        <MotionConfig reducedMotion="user">
            <ProductShell>
                {/* Hero: the product window fills the banner, and the headline slides up over it as the page scrolls */}
                <section className="relative">
                    <div className={`sticky top-0 h-screen overflow-hidden ${heroBackground}`}>
                        <div className="flex h-full items-center px-3 pb-14 pt-24 md:items-start md:px-0 md:pb-0 md:pt-[68px]">
                            <DemandBanner />
                        </div>
                        <a href="#headline" aria-label="Scroll to read more" title="Scroll to read more" className="absolute bottom-4 left-3 hidden h-11 w-11 items-center justify-center border-2 border-slate-200 bg-white text-[#0B1030] hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:flex">
                            <motion.span aria-hidden="true" animate={{ y: [0, 4, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}><ChevronDown size={20} /></motion.span>
                        </a>
                    </div>

                    <div id="headline" className={`relative z-10 flex min-h-screen scroll-mt-0 items-center border-t border-slate-300 py-20 shadow-[0_-1px_0_rgba(15,23,42,0.06)] ${heroBackground}`}>
                        <div className="mx-auto w-full max-w-[1400px] px-6 text-center md:px-12">
                            <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center justify-center gap-2 text-[14px] text-slate-500">
                                <Link to="/" className="hover:text-slate-900">Home</Link>
                                <ChevronRight size={15} aria-hidden="true" />
                                <span>Products</span>
                                <ChevronRight size={15} aria-hidden="true" />
                                <span aria-current="page" translate="no" className="font-semibold text-slate-900"><BrandName name={hero.name} /></span>
                            </nav>
                            <h1 className="mb-7 text-balance font-display text-[clamp(2.8rem,7.4vw,7.25rem)] leading-[1.02] text-[#0B1030]">
                                {hero.headline} <span className="text-gradient-brand">{hero.accent}</span>
                            </h1>
                            <p className="mx-auto mb-10 max-w-4xl text-pretty text-[clamp(1.1rem,1.7vw,1.6rem)] leading-relaxed text-slate-600"><BrandText text={hero.intro} /></p>
                            <div className="flex flex-wrap items-center justify-center gap-5">
                                <Link to="/book-demo" className={`${primaryButton} !px-10 !py-4 !text-[18px]`}>Book a Demo</Link>
                                <a href="#demo" className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#0B1030]/20 px-10 py-4 text-[18px] font-bold text-[#0B1030] transition-colors hover:bg-[#0B1030]/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
                                    <Play size={20} aria-hidden="true" /> Watch the demo
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* What is demand planning, and the demo video */}
                <DemoShowcase id="demo" src={demoVideo?.src} label="the ZappcodeAI+ demo">
                    <div className="ai-float h-[210px] w-[340px] max-w-full [zoom:0.85] md:[zoom:1.05] lg:[zoom:1.25] xl:[zoom:1.6]">
                        <DemandDemo />
                    </div>
                    <p className="text-[13px] text-slate-400">The demo video is coming soon.</p>
                </DemoShowcase>

                <section className="bg-white py-12 md:py-16">
                    <div className="mx-auto max-w-4xl px-6 text-center md:px-12 [&_li]:text-left">
                        <div>
                            <h2 className={`${title} mb-5`}>{whatIs.title}</h2>
                            {whatIs.text.map((paragraph) => (
                                <p key={paragraph} className="mb-4 text-pretty text-[17px] leading-relaxed text-slate-600"><BrandText text={paragraph} /></p>
                            ))}
                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <div className="rounded-[22px] border-2 border-slate-200 bg-slate-50 p-5">
                                    <p className="mb-3 text-[14px] font-bold text-slate-500">Without it</p>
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
                                    <p className="mb-3 text-[14px] font-bold text-blue-700">With <BrandName name="ZappcodeAI+" /></p>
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

                {/* How it works */}
                <section className="bg-[#F4F5FA] py-12 md:py-16">
                    <div className={container}>
                        <Intro heading={how.title} text={how.intro} />
                        <SetupSteps steps={how.steps} />
                    </div>
                </section>

                {/* What is inside */}
                <section className="bg-white py-12 md:py-16">
                    <div className={container}>
                        <Intro heading="Everything you need to plan stock" />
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

                {/* Reports at a glance */}
                <section className="bg-[#F4F5FA] py-12 md:py-16">
                    <div className={container}>
                        <Intro heading={insights.title} text={insights.text} />
                        <InsightCharts />
                        <ul className="mt-8 flex flex-wrap justify-center gap-2.5" aria-label="More that is included">
                            {insights.also.map((item, i) => (
                                <motion.li
                                    key={item}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 1 }}
                                    transition={{ duration: 0.35, delay: i * 0.04 }}
                                    className="rounded-full border-2 border-blue-100 bg-white px-4 py-1.5 text-[13.5px] font-semibold text-slate-700"
                                >
                                    {item}
                                </motion.li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Try a decision first */}
                <section className="bg-white py-12 md:py-16">
                    <div className={container}>
                        <Intro heading={scenario.title} text={scenario.text} />
                        <WhatIfDemo />
                    </div>
                </section>

                {/* Why ZappcodeAI+ */}
                <section className="bg-[#F4F5FA] py-12 md:py-16">
                    <div className={container}>
                        <Intro heading={<BrandName name={why.title} />} />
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

                {/* Book a demo */}
                <section className="bg-white py-12 md:py-16">
                    <div className={container}>
                        <div className="relative overflow-hidden rounded-[32px] bg-[#0B1030] bg-[radial-gradient(34rem_22rem_at_12%_0%,rgba(14,116,144,0.5),transparent),radial-gradient(34rem_24rem_at_95%_100%,rgba(37,99,235,0.55),transparent)] px-6 py-12 text-center text-white md:px-12 md:py-14">
                            <h2 className="mx-auto max-w-3xl text-balance font-display text-[clamp(1.9rem,3.8vw,3.25rem)] leading-[1.1]"><BrandText text={closing.title} /></h2>
                            <p className="mx-auto mt-4 max-w-2xl text-pretty text-[17px] leading-relaxed text-slate-200"><BrandText text={closing.text} /></p>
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
