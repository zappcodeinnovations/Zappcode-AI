import { Link } from 'react-router-dom';
import {
    Bug, ChevronDown, ChevronRight, ClipboardCheck, FileSpreadsheet, Handshake, MessageCircle,
    NotebookPen, ShieldCheck, User, UserCheck, Users,
} from 'lucide-react';
import { ProductShell, container, primaryButton } from '../../components/ProductSections';
import AppScreens from '../../components/zems/AppScreens';
import useSeo from '../../components/useSeo';
import FeatureExplorer from '../../components/zems/FeatureExplorer';
import { HrDashboardScreen } from '../../components/zems/FeatureScreens';
import WhyTimeline from '../../components/zems/WhyTimeline';
import StepsTimeline from '../../components/zems/StepsTimeline';
import appHome from '../../assets/zems-app/clock-out.webp';
import { about, closing, faqs, hero, platforms, roles, seo } from '../../data/zemsContent';

// ZEMS product page. All of its words come from data/zemsContent.

const title = 'text-balance font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.1]';
// one accent colour for the whole page
const tones = ['#2563EB'];
const tone = (i: number) => tones[i % tones.length];
const roleIcons = [ShieldCheck, Users, UserCheck, ClipboardCheck, Bug, User, Handshake];
// What ZEMS replaces, as named in the "One Unified, Connected System" text.
const replaced = [
    { icon: FileSpreadsheet, text: 'Scattered spreadsheets', turn: '-rotate-3' },
    { icon: MessageCircle, text: 'WhatsApp approvals', turn: 'rotate-2' },
    { icon: NotebookPen, text: 'Paper registers', turn: '-rotate-1' },
];

function Heading({ children, light = false }: { children: string; light?: boolean }) {
    return <h2 className={`${title} mb-10 text-center ${light ? 'text-white' : 'text-slate-900'}`}>{children}</h2>;
}

/** The web dashboard (the same one the features show) with the phone app beside it, so neither hides the other. */
function Devices() {
    return (
        <div className="mx-auto flex w-full min-w-0 max-w-[760px] flex-col items-center gap-4 sm:flex-row sm:items-end">
            <div className="w-full min-w-0 flex-1 overflow-hidden rounded-2xl border border-white/15 bg-white shadow-[0_30px_70px_rgba(0,0,0,0.45)] sm:mb-8">
                <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                    {['#F87171', '#FBBF24', '#34D399'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
                </div>
                <div className="p-2">
                    <HrDashboardScreen />
                </div>
            </div>
            <img
                src={appHome}
                alt="ZEMS mobile app home screen while working, with the time worked today, a start break button and quick actions"
                loading="lazy"
                draggable={false}
                width={600}
                height={1236}
                className="h-auto w-[210px] shrink-0 drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)] sm:w-[160px] xl:w-[180px]"
            />
        </div>
    );
}

export default function ZemsPage() {
    useSeo(seo.title, seo.description);

    return (
        <ProductShell>
            {/* Hero */}
            <section className="relative overflow-hidden bg-white pb-10 pt-24 text-[#0B1030]">
                <div className={`${container} grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]`}>
                    <div className="min-w-0">
                        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                            <Link to="/" className="hover:text-slate-900">Home</Link>
                            <ChevronRight size={14} aria-hidden="true" />
                            <span>Products</span>
                            <ChevronRight size={14} aria-hidden="true" />
                            <span aria-current="page" translate="no" className="font-bold text-gradient-brand">ZEMS-HRMS</span>
                        </nav>
                        <h1 className="mb-4 text-balance font-display text-[clamp(2.4rem,min(4.4vw,8svh),4.25rem)] leading-[1.05]">
                            {hero.headline.replace(` ${hero.accent}`, '')} <span className="text-gradient-brand">{hero.accent}</span>
                        </h1>
                        <p className="mb-6 max-w-xl text-pretty text-[17px] leading-relaxed text-slate-600">{hero.intro}</p>
                        <div className="mb-6 flex flex-wrap items-center gap-4">
                            <Link to="/book-demo" className={primaryButton}>Book a Demo</Link>
                            <a href="#features" className="rounded-full border-2 border-[#0B1030]/20 px-8 py-3.5 text-[15px] font-bold text-[#0B1030] transition-colors hover:bg-[#0B1030]/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">See Features</a>
                        </div>
                        <ul className="grid max-w-xl gap-3 sm:grid-cols-2">
                            {hero.highlights.map(({ icon: Icon, text }, i) => (
                                <li key={text} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-[14px] font-medium leading-snug text-slate-800 shadow-sm">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white" style={{ background: tone(i) }}>
                                        <Icon size={17} aria-hidden="true" />
                                    </span>
                                    {text}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="relative">
                        <AppScreens />
                    </div>
                </div>
            </section>

            {/* One connected system */}
            <section className="bg-white py-16 md:py-24">
                <div className={container}>
                    <Heading>{about.title}</Heading>
                    {/* The picture and the two paragraphs share one set of columns, so their edges line up. */}
                    <div className="mx-auto max-w-[1040px]">
                        <div className="grid md:grid-cols-[1fr_120px_1fr]">
                            {/* Three equal rows, so each card's middle is where its line starts */}
                            <ul className="grid grid-rows-3">
                                {replaced.map(({ icon: Icon, text }) => (
                                    <li key={text} className="flex py-2">
                                        <p className="flex min-h-16 flex-1 items-center gap-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 font-semibold text-slate-600">
                                            <Icon size={24} aria-hidden="true" className="shrink-0" />
                                            {text}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                            {/* Three loose ends running into one */}
                            <svg aria-hidden="true" viewBox="0 0 120 240" preserveAspectRatio="none" className="hidden h-full min-h-60 w-full md:block" fill="none">
                                {['M0 40 C60 40 60 120 120 120', 'M0 120 H120', 'M0 200 C60 200 60 120 120 120'].map((d, i) => (
                                    <g key={d}>
                                        <path d={d} stroke="#BFDBFE" strokeWidth="2" />
                                        <path d={d} stroke="#2563EB" strokeWidth="4" strokeLinecap="round" pathLength={100} strokeDasharray="14 200" className="ai-signal" style={{ animationDelay: `${i * 0.4}s` }} />
                                    </g>
                                ))}
                            </svg>
                            <span aria-hidden="true" className="mx-auto h-8 w-0.5 bg-blue-200 md:hidden" />
                            <div className="flex flex-col items-center justify-center rounded-[28px] bg-gradient-brand p-8 text-center text-white md:my-2">
                                <p translate="no" className="font-display text-6xl">ZEMS</p>
                                <p className="mt-2 text-[15px] font-medium text-white/90">One employee record for every step</p>
                            </div>
                        </div>
                        <div className="mt-10 grid gap-6 text-pretty text-[17px] leading-relaxed text-slate-600 md:grid-cols-[1fr_120px_1fr] md:gap-0">
                            {about.text.map((paragraph, i) => <p key={paragraph} className={i === 1 ? 'md:col-start-3' : ''}>{paragraph}</p>)}
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="bg-white py-8 md:py-10">
                <div className={container}>
                    <h2 className={`${title} mb-6 text-center text-slate-900`}>Features</h2>
                    <FeatureExplorer />
                </div>
            </section>

            {/* Roles */}
            <section className="bg-white py-16 md:py-24">
                <div className={container}>
                    <Heading>Built for Everyone in Your Company</Heading>
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {roles.map(([role, gets], i) => {
                            const Icon = roleIcons[i];
                            return (
                                <li
                                    key={role}
                                    className={`rounded-[22px] border-2 p-6 transition-transform duration-300 hover:-translate-y-1.5 ${i === roles.length - 1 ? 'sm:col-span-2' : ''}`}
                                    style={{ borderColor: `${tone(i)}4D`, background: '#fff' }}
                                >
                                    <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ background: tone(i), boxShadow: `0 10px 22px ${tone(i)}59` }}>
                                        <Icon size={22} aria-hidden="true" />
                                    </span>
                                    <h3 className="mb-2 font-display text-2xl text-slate-900">{role}</h3>
                                    <p className="text-pretty text-[14.5px] leading-relaxed text-slate-600">{gets}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            {/* Web and mobile */}
            <section className="bg-[#0B1030] py-16 text-white md:py-24">
                <div className={`${container} grid items-center gap-12 xl:grid-cols-[minmax(0,0.7fr)_minmax(0,1.45fr)]`}>
                    <div>
                        <h2 className={`${title} mb-6`}>{platforms.title}</h2>
                        <p className="max-w-xl text-pretty text-lg leading-relaxed text-slate-300">{platforms.text}</p>
                    </div>
                    <Devices />
                </div>
            </section>

            <WhyTimeline />

            {/* How it works */}
            <section className="bg-white py-16 md:py-24">
                <div className={container}>
                    <Heading>How It Works</Heading>
                    <StepsTimeline />
                </div>
            </section>

            {/* Questions */}
            <section className="bg-white py-16 md:py-24">
                <div className={`${container} !max-w-[900px]`}>
                    <Heading>Questions & Answers</Heading>
                    <div className="space-y-3">
                        {faqs.map(([question, answer]) => (
                            <details key={question} className="group rounded-2xl border-2 border-slate-200 bg-white px-6 py-4 open:border-blue-500">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                                    {question}
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 transition-transform group-open:rotate-180">
                                        <ChevronDown size={18} aria-hidden="true" />
                                    </span>
                                </summary>
                                <p className="mt-3 text-pretty leading-relaxed text-slate-600">{answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* Closing */}
            <section className="bg-white py-16 md:py-24">
                <div className={container}>
                    <div className="relative overflow-hidden rounded-[32px] bg-[#0B1030] px-7 py-14 text-white md:px-14">
                        <div className="mx-auto max-w-2xl text-center">
                            <h2 className={`${title} mb-4`}>{closing.title}</h2>
                            <p className="mb-8 text-lg text-slate-300">{closing.text}</p>
                            <Link to="/book-demo" className="inline-flex rounded-full bg-white px-8 py-3.5 text-[15px] font-bold text-[#0B1030] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">{closing.button}</Link>
                        </div>
                    </div>
                </div>
            </section>
        </ProductShell>
    );
}
