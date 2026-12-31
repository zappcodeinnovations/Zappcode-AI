import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { ProductHero, ProductShell, ProductSteps, container, heading, primaryButton, type ProductStep } from './ProductSections';
import type { Product } from '../data/products';

export type ProductFeature = {
    icon: LucideIcon;
    title: string;
    description: string;
};

type Props = {
    product: Product;
    headline: string;
    intro: string;
    stepsTitle: string;
    steps: ProductStep[];
    features: ProductFeature[];
    /** Optional paragraph under the "What's Inside" heading. Pages that leave it out render exactly as before. */
    featuresIntro?: string;
};

export default function ProductPageLayout({ product, headline, intro, stepsTitle, steps, features, featuresIntro }: Props) {
    return (
        <ProductShell>
            <ProductHero
                product={product}
                headline={headline}
                intro={intro}
                actions={<Link to="/book-demo" className={primaryButton}>Book a Demo</Link>}
            />
            <ProductSteps title={stepsTitle} steps={steps} />

            <section className="bg-[#F4F7FF] py-16 md:py-24">
                <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr]`}>
                    {featuresIntro ? (
                        <div>
                            <h2 className={`${heading} text-slate-900`}>What’s Inside</h2>
                            <p className="mt-4 text-pretty leading-relaxed text-slate-600">{featuresIntro}</p>
                        </div>
                    ) : (
                        <h2 className={`${heading} text-slate-900`}>What’s Inside</h2>
                    )}
                    <ul className="grid gap-x-10 sm:grid-cols-2">
                        {features.map((feature) => (
                            <li key={feature.title} className="border-t border-slate-300/70 py-6">
                                <feature.icon size={22} aria-hidden="true" className="mb-3 text-blue-600" />
                                <h3 className="mb-1.5 text-lg font-semibold text-slate-900">{feature.title}</h3>
                                <p className="text-pretty leading-relaxed text-slate-600">{feature.description}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </ProductShell>
    );
}
