import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { ProductHero, ProductShell, ProductSteps, container, heading, primaryButton } from '../../components/ProductSections';
import { products } from '../../data/products';
import { about, benefits, closing, faqs, hero, modules, platforms, roles, seo, steps } from '../../data/zemsContent';

// Sets the tab title and meta description while the page is open, then restores them.
function useSeo(title: string, description: string) {
    useEffect(() => {
        const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        const previousTitle = document.title;
        const previousDescription = meta?.content ?? '';
        document.title = title;
        if (meta) meta.content = description;
        return () => {
            document.title = previousTitle;
            if (meta) meta.content = previousDescription;
        };
    }, [title, description]);
}

export default function ZemsHrmsPage() {
    useSeo(seo.title, seo.description);

    return (
        <ProductShell>
            <ProductHero
                product={products.hrms}
                headline={hero.headline}
                intro={hero.intro}
                actions={
                    <>
                        <Link to="/book-demo" className={primaryButton}>Book a Demo</Link>
                        <a
                            href="#features"
                            className="rounded-full border border-white/25 px-8 py-3.5 text-[15px] font-bold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-400"
                        >
                            See Features
                        </a>
                    </>
                }
            >
                <ul className="grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
                    {hero.highlights.map(({ icon: Icon, text }) => (
                        <li key={text} className="flex items-center gap-3 text-[15px] text-slate-200">
                            <Icon size={20} aria-hidden="true" className="shrink-0 text-sky-300" />
                            {text}
                        </li>
                    ))}
                </ul>
            </ProductHero>

            <section className="py-16 md:py-24">
                <div className={`${container} grid gap-8 lg:grid-cols-[1fr_2fr]`}>
                    <h2 className={`${heading} text-slate-900`}>{about.title}</h2>
                    <div className="max-w-2xl space-y-5 text-pretty text-xl leading-relaxed text-slate-700">
                        {about.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    </div>
                </div>
            </section>

            <section id="features" className="scroll-mt-4 bg-[#F4F7FF] py-16 md:py-24">
                <div className={container}>
                    <h2 className={`${heading} mb-8 text-slate-900`}>Features</h2>
                    <nav aria-label="Features" className="mb-6 flex flex-wrap gap-2">
                        {modules.map((module) => (
                            <a
                                key={module.id}
                                href={`#${module.id}`}
                                className="rounded-full border border-slate-300/70 bg-white px-4 py-2 text-[14px] font-medium text-slate-700 hover:border-blue-500 hover:text-blue-600"
                            >
                                {module.title}
                            </a>
                        ))}
                    </nav>

                    {modules.map(({ id, icon: Icon, title, points }) => (
                        <article key={id} id={id} className="grid scroll-mt-20 gap-6 border-t border-slate-300/70 py-10 lg:grid-cols-[1fr_2fr]">
                            <h3 className="flex items-start gap-3 text-2xl font-semibold text-slate-900">
                                <Icon size={26} aria-hidden="true" className="mt-0.5 shrink-0 text-blue-600" />
                                {title}
                            </h3>
                            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
                                {points.map(([term, detail]) => (
                                    <div key={term}>
                                        <dt className="font-semibold text-slate-900">{term}</dt>
                                        <dd className="mt-1 text-pretty leading-relaxed text-slate-600">{detail}</dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    ))}
                </div>
            </section>

            <section className="py-16 md:py-24">
                <div className={container}>
                    <h2 className={`${heading} mb-10 text-slate-900`}>Built for Everyone in Your Company</h2>
                    <table className="w-full border-collapse text-left">
                        <thead className="sr-only">
                            <tr><th scope="col">Role</th><th scope="col">What they get</th></tr>
                        </thead>
                        <tbody>
                            {roles.map(([role, gets]) => (
                                <tr key={role} className="border-t border-slate-200 align-top">
                                    <th scope="row" className="w-32 py-5 pr-6 font-semibold text-slate-900 md:w-1/3">{role}</th>
                                    <td className="py-5 text-slate-600">{gets}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="bg-[#0A1033] py-16 text-white md:py-24">
                <div className={`${container} grid gap-8 lg:grid-cols-[1fr_2fr]`}>
                    <h2 className={heading}>{platforms.title}</h2>
                    <p className="max-w-2xl text-pretty text-xl leading-relaxed text-slate-300">{platforms.text}</p>
                </div>
            </section>

            <section className="py-16 md:py-24">
                <div className={container}>
                    <h2 className={`${heading} mb-10 text-slate-900`}>Why Choose ZEMS</h2>
                    <dl className="grid gap-x-10 md:grid-cols-2">
                        {benefits.map(([term, detail]) => (
                            <div key={term} className="border-t border-slate-200 py-6">
                                <dt className="text-lg font-semibold text-slate-900">{term}</dt>
                                <dd className="mt-1.5 text-pretty leading-relaxed text-slate-600">{detail}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <div className="bg-[#F4F7FF]">
                <ProductSteps title="How It Works" steps={steps} />
            </div>

            <section className="py-16 md:py-24">
                <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr]`}>
                    <h2 className={`${heading} text-slate-900`}>Questions & Answers</h2>
                    <div>
                        {faqs.map(([question, answer]) => (
                            <details key={question} className="group border-t border-slate-200 py-5">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-slate-900 hover:text-blue-600 [&::-webkit-details-marker]:hidden">
                                    {question}
                                    <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
                                </summary>
                                <p className="mt-3 text-pretty leading-relaxed text-slate-600">{answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-[#0A1033] py-16 text-center text-white md:py-24">
                <div className={container}>
                    <h2 className={`${heading} mb-4`}>{closing.title}</h2>
                    <p className="mb-8 text-lg text-slate-300">{closing.text}</p>
                    <Link to="/book-demo" className={primaryButton}>{closing.button}</Link>
                </div>
            </section>
        </ProductShell>
    );
}
