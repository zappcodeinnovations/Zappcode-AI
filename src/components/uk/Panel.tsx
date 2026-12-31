import type { ReactNode } from 'react';
import { container } from './ukShared';

// One poster in the series: a square-edged panel on the black canvas, ruled with fine grey lines that fall
// on every other column of the 12-column grid inside it (lg:grid-cols-12 with gap-x-6 lines up with a
// 6-column grid with the same gap). Amber light can enter from one side.

const light = {
    right: 'bg-[radial-gradient(ellipse_70%_80%_at_100%_35%,rgb(249_134_16/0.13),transparent_70%)]',
    left: 'bg-[radial-gradient(ellipse_70%_80%_at_0%_40%,rgb(249_134_16/0.11),transparent_70%)]',
};

export default function Panel({ id, labelledBy, from, first = false, className = '', children }: {
    id: string;
    labelledBy: string;
    /** the side the amber light comes in from */
    from?: keyof typeof light;
    /** the hero sits under the fixed navbar */
    first?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section id={id} aria-labelledby={labelledBy} className={`scroll-mt-18 lg:scroll-mt-22 ${first ? 'pt-[4.5rem] lg:pt-[5.25rem]' : 'pt-3'}`}>
            <div className={`${container} max-sm:px-3`}>
                <div className={`relative isolate overflow-clip border border-uk-cream/12 ${className}`}>
                    {from && <div aria-hidden="true" className={`absolute inset-0 -z-10 ${light[from]}`} />}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-5 left-5 -z-10 grid grid-cols-2 gap-x-6 border-r border-uk-cream/[0.07] sm:right-8 sm:left-8 sm:grid-cols-4 lg:right-10 lg:left-10 lg:grid-cols-6">
                        {Array.from({ length: 6 }, (_, i) => (
                            <span key={i} className={`border-l border-uk-cream/[0.07] ${i >= 2 ? 'max-sm:hidden' : ''} ${i >= 4 ? 'max-lg:hidden' : ''}`} />
                        ))}
                    </div>
                    <div className="px-5 sm:px-8 lg:px-10">{children}</div>
                </div>
            </div>
        </section>
    );
}
