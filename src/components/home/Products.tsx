import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInView } from 'framer-motion';
import { productList, type Product } from '../../data/products';
import { Section } from './ui';
import { buttons, h2, headline } from './styles';
import BrandName from '../BrandName';

// The product demos are drawn with soft corners; the homepage keeps everything square.
const stage = 'bg-[#07081A] p-4 text-white [&_*]:rounded-none';

function ProductRow({ product, active, onEnter }: { product: Product; active: boolean; onEnter: () => void }) {
    const ref = useRef<HTMLLIElement>(null);
    // "In view" means crossing the middle of the screen.
    const inView = useInView(ref, { margin: '-48% 0px -48% 0px' });
    useEffect(() => { if (inView) onEnter(); }, [inView, onEnter]);
    const { name, path, description, Demo } = product;

    return (
        <li ref={ref} className="flex flex-col justify-center border-t border-[#0B1030]/15 py-12 lg:min-h-[360px]">
            <h3 translate="no" className={`${headline} text-4xl md:text-5xl transition-colors ${active ? '' : 'lg:text-[#0B1030]/35'}`}><BrandName name={name} /></h3>
            <p className="mt-4 max-w-md text-pretty text-lg leading-relaxed text-slate-600">{description}</p>
            <div className={`${stage} mt-6 h-56 lg:hidden`}><Demo /></div>
            <div className="mt-6">
                <Link to={path} className={buttons.dark}>Explore <BrandName name={name} /></Link>
            </div>
        </li>
    );
}

export default function Products() {
    const [active, setActive] = useState(0);
    // Stable callbacks, one per row, so the rows' effects only run when visibility changes.
    const [enter] = useState(() => productList.map((_, i) => () => setActive(i)));
    const { Demo, path } = productList[active];

    return (
        <Section tone="paper" id="products">
            <h2 className={`${h2} mb-12 max-w-[18ch]`}>Four products, built to run your business</h2>
            <div className="grid gap-12 lg:grid-cols-2">
                <ul>
                    {productList.map((product, i) => (
                        <ProductRow key={product.path} product={product} active={i === active} onEnter={enter[i]} />
                    ))}
                </ul>
                <div className="hidden lg:block">
                    <div key={path} className={`${stage} sticky top-24 h-[440px] p-8`}><Demo /></div>
                </div>
            </div>
        </Section>
    );
}
