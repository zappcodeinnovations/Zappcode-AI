import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import type { Product } from '../data/products';
import BrandName from './BrandName';

// Building blocks shared by the product pages.

export type ProductStep = {
    title: string;
    description: string;
};

export const heading = 'text-balance text-3xl font-semibold tracking-tight md:text-4xl';
export const container = 'mx-auto max-w-[1280px] px-6 md:px-12';
export const primaryButton =
    'inline-flex rounded-full bg-gradient-brand px-8 py-3.5 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400';

const stepLines = ['bg-sky-400', 'bg-blue-600', 'bg-orange-500'];

export function ProductShell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col bg-white font-sans">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
            >
                Skip to content
            </a>
            <Navbar />
            <main id="main" className="flex-grow">{children}</main>
            <Footer />
        </div>
    );
}

type HeroProps = {
    product: Product;
    headline: string;
    intro: string;
    actions: ReactNode;
    children?: ReactNode;
};

export function ProductHero({ product, headline, intro, actions, children }: HeroProps) {
    const { name, Demo } = product;

    return (
        <section className="bg-[#0A1033] bg-[radial-gradient(60rem_40rem_at_85%_20%,rgba(37,99,235,0.35),transparent)] pt-28 pb-16 text-white md:pt-36 md:pb-24">
            <div className={`${container} grid items-center gap-12 lg:grid-cols-2`}>
                <div className="min-w-0">
                    <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[13px] text-slate-300">
                        <Link to="/" className="hover:text-white">Home</Link>
                        <ChevronRight size={14} aria-hidden="true" />
                        <span>Products</span>
                        <ChevronRight size={14} aria-hidden="true" />
                        <span aria-current="page" translate="no" className="font-semibold text-white"><BrandName name={name} /></span>
                    </nav>

                    <p translate="no" className="mb-3 text-xl font-semibold text-sky-300"><BrandName name={name} /></p>
                    <h1 className="mb-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
                        {headline}
                    </h1>
                    <p className="mb-9 max-w-xl text-pretty text-lg text-slate-300">{intro}</p>
                    <div className="flex flex-wrap items-center gap-4">{actions}</div>
                </div>

                <div className="h-80 min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-[0_32px_80px_rgba(0,0,0,0.35)] md:h-96">
                    <Demo />
                </div>
            </div>
            {children && <div className={`${container} mt-14`}>{children}</div>}
        </section>
    );
}

export function ProductSteps({ title, steps }: { title: string; steps: ProductStep[] }) {
    return (
        <section className="py-16 md:py-24">
            <div className={container}>
                <h2 className={`${heading} mb-12 text-slate-900`}>{title}</h2>
                <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
                    {steps.map((step, i) => (
                        <li key={step.title} className="md:pr-10">
                            <span aria-hidden="true" className={`mb-6 block h-1 w-full ${stepLines[i % stepLines.length]}`} />
                            <h3 className="mb-3 text-2xl font-semibold text-slate-900">{step.title}</h3>
                            <p className="text-pretty leading-relaxed text-slate-600">{step.description}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
