import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { CaseStudy } from '../../data/ukEcommerceContent';
import { caseStudies, results } from '../../data/ukEcommerceContent';
import EnquiryLink from './EnquiryLink';
import Panel from './Panel';
import { body, display, focusRing, quick, textLink } from './ukShared';

// Panel 3, "What changed for our clients?": choose a client, then read one short report. The client's own
// picture on one side; on the other the metric, the two figures with their dates (after in amber), what the
// difference means and the one thing we changed. Switching clients crossfades the whole report; the figures never
// move or count. Each client keeps its own address (#off-the-hook-london, #thomas-crick-uk).

const indexFromHash = () => caseStudies.findIndex((study) => `#${study.id}` === window.location.hash);

export default function ClientWork() {
    const reduced = useReducedMotion();
    const [active, setActive] = useState(() => Math.max(0, indexFromHash()));
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const preloaded = useRef(false);
    const study = caseStudies[active];

    // a link to one client's report, followed while the page is open
    useEffect(() => {
        const follow = () => {
            const index = indexFromHash();
            if (index >= 0) setActive(index);
        };
        window.addEventListener('hashchange', follow);
        return () => window.removeEventListener('hashchange', follow);
    }, []);

    // fetch the other client's picture before it is asked for, so the crossfade never shows a gap
    const preload = () => {
        if (preloaded.current) return;
        preloaded.current = true;
        caseStudies.forEach(({ picture }) => {
            const image = new Image();
            if (picture.srcSet) image.srcset = picture.srcSet;
            image.src = picture.src;
        });
    };

    const choose = (index: number, focus = false) => {
        setActive(index);
        if (focus) tabs.current[index]?.focus();
    };

    // arrow keys, Home and End move between the clients, as in any set of tabs
    const onKeyDown = (event: KeyboardEvent) => {
        const last = caseStudies.length - 1;
        const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        choose(next > last ? 0 : next < 0 ? last : next, true);
    };

    return (
        <Panel id="work" labelledBy="work-title" from="right">
            {caseStudies.map(({ id }) => <span key={id} id={id} className="block scroll-mt-18 lg:scroll-mt-22" />)}
            <div className="py-12 lg:py-20">
                <div className="grid gap-y-7 lg:grid-cols-12 lg:items-end lg:gap-x-6">
                    <h2 id="work-title" className={`${display} max-w-[12ch] text-[clamp(2.5rem,6.2vw,6.25rem)] leading-[0.95] text-balance lg:col-span-8`}>{results.title}</h2>
                    <div role="tablist" aria-label={results.chooser} onKeyDown={onKeyDown} onPointerEnter={preload} onFocus={preload} className="flex flex-wrap gap-2 sm:gap-2.5 lg:col-span-4 lg:justify-end lg:pb-2">
                        {caseStudies.map((item, index) => {
                            const selected = index === active;
                            return (
                                <button
                                    key={item.id}
                                    ref={(button) => { tabs.current[index] = button; }}
                                    id={`${item.id}-tab`}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    aria-controls="work-report"
                                    tabIndex={selected ? 0 : -1}
                                    onClick={() => choose(index)}
                                    className={`inline-flex min-h-12 items-center px-4 text-[15px] font-semibold sm:px-5 sm:text-[17px] ${focusRing} ${quick} ${selected ? 'bg-uk-cream text-uk-canvas' : 'text-uk-cream shadow-[inset_0_0_0_1px_rgb(255_246_233/0.35)] hover:shadow-[inset_0_0_0_1px_rgb(255_246_233/0.9)]'}`}
                                >
                                    {item.client}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* popLayout lets the outgoing report fade out over the incoming one: a true crossfade */}
                <div id="work-report" role="tabpanel" aria-labelledby={`${study.id}-tab`} className="relative mt-8 lg:mt-12">
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                            key={study.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduced ? 0 : 0.2, ease: 'easeInOut' }}
                            className="w-full"
                        >
                            <Report study={study} />
                        </motion.div>
                    </AnimatePresence>
                </div>

                <EnquiryLink className="mt-10 lg:mt-14" />
            </div>
        </Panel>
    );
}

function Report({ study }: { study: CaseStudy }) {
    const { client, picture, metric, figures, summary, changed, live } = study;

    return (
        <article aria-labelledby={`${study.id}-name`} className="grid gap-y-8 border-t border-uk-cream/15 pt-8 lg:grid-cols-12 lg:gap-x-6 lg:pt-10">
            <figure className="min-w-0 lg:col-span-5">
                <img
                    src={picture.src}
                    srcSet={picture.srcSet}
                    sizes="(min-width: 1440px) 34rem, (min-width: 1024px) 38vw, 100vw"
                    width={picture.width}
                    height={picture.height}
                    alt={picture.alt}
                    loading="lazy"
                    className="aspect-[4/3] h-auto w-full object-cover object-[50%_35%] lg:aspect-[4/5]"
                />
                <figcaption className="mt-3 text-[15px] leading-snug text-uk-fog">{picture.caption}</figcaption>
            </figure>

            <div className="min-w-0 lg:col-span-6 lg:col-start-7 lg:pt-2">
                <h3 id={`${study.id}-name`} className="sr-only">{client}</h3>
                <p className="max-w-[36rem] text-[19px] leading-snug font-medium text-balance lg:text-[22px]">{metric}</p>

                {figures && <Figures figures={figures} className="mt-6 border-t border-uk-cream/15 pt-6 lg:mt-8 lg:pt-8" />}

                <p className={`max-w-[40rem] text-pretty ${body} ${figures ? 'mt-7 lg:mt-8' : 'mt-5'}`}>{summary}</p>

                <div className="mt-7 border-t border-uk-cream/15 pt-6 lg:mt-9 lg:pt-7">
                    <h4 className="text-[15px] font-medium text-uk-fog">{results.changed}</h4>
                    <p className={`mt-2 max-w-[40rem] text-pretty ${body}`}>{changed}</p>
                    <a href={live.href} target="_blank" rel="noopener" className={`mt-2 text-[16px] ${textLink}`}>
                        {live.label}<span aria-hidden="true">&nbsp;↗</span><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                </div>
            </div>
        </article>
    );
}

/** Before and after, side by side at every width, each with its date; the after figure in amber. The columns share
 * their rows, so when one label wraps the two figures still line up. */
export function Figures({ figures, size = 'large', className = '' }: { figures: NonNullable<CaseStudy['figures']>; size?: 'large' | 'small'; className?: string }) {
    const figure = `${display} block leading-[0.88] tabular-nums ${size === 'large' ? 'text-[clamp(3.75rem,11vw,8rem)]' : 'text-[clamp(3.25rem,7vw,5.5rem)]'}`;
    const label = 'text-[15px] leading-snug font-medium sm:text-[16px]';

    return (
        <dl className={`grid grid-cols-2 grid-rows-[auto_auto_auto] gap-x-5 lg:gap-x-10 ${className}`}>
            <div className="row-span-3 grid grid-rows-subgrid">
                <dt className={`${label} self-end text-uk-fog`}>{results.before}</dt>
                <dd className={`mt-3 ${figure} text-uk-cream/45`}>{figures.before.value}</dd>
                <dd className="mt-3 text-[15px] text-uk-fog">{figures.before.date}</dd>
            </div>
            <div className="row-span-3 grid grid-rows-subgrid">
                <dt className={`${label} self-end text-uk-cream`}>{results.after}</dt>
                <dd className={`mt-3 ${figure} text-uk-orange`}>{figures.after.value}</dd>
                <dd className="mt-3 text-[15px] text-uk-fog">{figures.after.date}</dd>
            </div>
        </dl>
    );
}
