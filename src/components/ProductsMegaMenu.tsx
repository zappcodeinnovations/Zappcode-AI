import type { ReactNode } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { productList } from '../data/products';
import BrandName from './BrandName';

const ORANGE = '#F97316';
const BLUE = '#2563EB';
const CYAN = '#0EA5E9';
const VIOLET = '#7C3AED';

function Mark({ children }: { children: ReactNode }) {
    return (
        <svg viewBox="0 0 56 56" aria-hidden="true" className="h-14 w-14 shrink-0" fill="none" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
            {children}
        </svg>
    );
}

// Logo and two-line name for each product, in the order the products are listed.
const brands = [
    {
        maker: 'Zappcode', title: 'ZEMS-HRMS',
        logo: (
            <Mark>
                <circle cx="22" cy="17" r="9" stroke={BLUE} />
                <path d="M6 47c0-10 7-16 16-16s16 6 16 16" stroke={ORANGE} />
                <path d="M36 9a9 9 0 0 1 0 16M43 33c5 3 8 8 8 14" stroke={CYAN} />
            </Mark>
        ),
    },
    {
        maker: '', title: 'ZappcodeAI+',
        logo: (
            <Mark>
                <path d="M7 6v37a6 6 0 0 0 6 6h37" stroke={BLUE} />
                <path d="M18 39V31M29 39V27M40 39V24" stroke={CYAN} />
                <path d="M16 21l11-9 8 5 13-11M39 6h9v9" stroke={ORANGE} />
            </Mark>
        ),
    },
    {
        maker: 'Zappcode', title: 'Z-Billing',
        logo: (
            <Mark>
                <path d="M11 49V11a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v38l-6-4-6 4-5-4-6 4-5-4z" stroke={VIOLET} />
                <path d="M20 18h16M20 27h10" stroke={CYAN} />
                <path d="M23 36l4 4 8-9" stroke={ORANGE} />
            </Mark>
        ),
    },
    {
        maker: 'ZappKode', title: 'CRM',
        logo: (
            <Mark>
                <path d="M46 20a21 21 0 1 1-10-10" stroke={BLUE} />
                <path d="M38 27a11 11 0 1 1-9-8" stroke={CYAN} />
                <path d="M28 30l17-17M40 8l1 10 9 1" stroke={ORANGE} />
            </Mark>
        ),
    },
];

export default function ProductsMegaMenu({ onClose }: { onClose: () => void }) {
    return (
        <MotionConfig reducedMotion="user">
            <motion.div
                id="products-menu"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-0 right-0 cursor-default border-b border-slate-200 bg-white text-slate-900 [color-scheme:light] shadow-[0_24px_48px_rgba(15,23,42,0.16)]"
            >
                <div className="max-h-[calc(100vh-66px)] overflow-y-auto overscroll-contain">
                    <div className="mx-auto max-w-[1480px] px-8 py-7 xl:py-9">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-balance text-[2rem] leading-tight tracking-tight xl:text-[2.5rem]">Our Products</h2>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close products menu"
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
                            >
                                <X size={22} aria-hidden="true" />
                            </button>
                        </div>

                        <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                            {productList.map(({ name, path, description }, i) => {
                                const { maker, title, logo } = brands[i % brands.length];
                                return (
                                    <li key={path} className="flex">
                                        <Link
                                            to={path}
                                            onClick={onClose}
                                            aria-label={`${name}: ${description}`}
                                            className="group/card flex min-w-0 flex-1 flex-col items-start rounded-lg border border-slate-200 bg-[#F8FAFD] p-6 transition-[background-color,border-color,box-shadow] duration-200 hover:border-blue-200 hover:bg-white hover:shadow-[0_16px_36px_rgba(37,99,235,0.14)] focus-visible:outline-2 focus-visible:outline-blue-600 xl:px-7 xl:py-10"
                                        >
                                            <span className="flex items-center gap-3">
                                                {logo}
                                                <span translate="no" className="leading-none">
                                                    {maker && <span className="block text-[15px] font-semibold">{maker}</span>}
                                                    <span className={`${maker ? 'mt-4' : ''} block whitespace-nowrap text-[1.5rem] font-semibold tracking-tight`}><BrandName name={title} /></span>
                                                </span>
                                            </span>
                                            <span className="mt-5 block text-pretty text-[16px] leading-[1.75] text-slate-600">{description}</span>
                                            <span className="mt-auto flex items-center gap-2 pt-6 text-[14.5px] font-semibold uppercase tracking-wide text-blue-700">
                                                Explore Product
                                                <ChevronRight size={18} aria-hidden="true" className="transition-transform group-hover/card:translate-x-1" />
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </motion.div>
        </MotionConfig>
    );
}
