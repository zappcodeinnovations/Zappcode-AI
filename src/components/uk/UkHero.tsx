import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import zStill from '../../assets/uk-hero/z-still.webp';
import { cta, hero } from '../../data/ukEcommerceContent';
import EnquiryLink from './EnquiryLink';
import Panel from './Panel';
import { display, textLink } from './ukShared';

// Panel 1, the offer: who we help, the promise in two large lines, what we do and how to book, all live
// text from the first frame. The folded chrome Z stands centre-right, lit from the right; the headline
// runs over its outer edge. On phones the Z follows the button, cropped by the panel's right edge.
//
// The 3D Z loads after the words. With reduced motion, or without WebGL, a still of its final lit pose
// (assets/uk-hero/z-still.webp, rendered from the scene) stands in its place.

const ZScene = lazy(() => import('./ZScene'));

function HeroZ() {
    const reduced = useReducedMotion();
    const box = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    const [settled, setSettled] = useState(false);

    // the Z moves only while it can be seen, and stops drawing once it has come to rest
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
        watch.observe(el);
        return () => watch.disconnect();
    }, []);

    const still = <img src={zStill} alt="" width={1196} height={1188} className="absolute inset-0 size-full object-contain" />;

    return (
        <div
            ref={box}
            aria-hidden="true"
            className="pointer-events-none relative -mx-5 mt-4 h-[24rem] translate-x-[22%] sm:-mx-8 sm:h-[30rem] sm:translate-x-[18%] lg:absolute lg:inset-y-0 lg:right-[-2.5rem] lg:left-[40%] lg:mx-0 lg:mt-0 lg:h-auto lg:translate-x-0"
        >
            {/* the patch of wall the warm light reaches */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_42%_46%_at_58%_50%,rgb(249_134_16/0.24),rgb(249_134_16/0.06)_55%,transparent_75%)]" />
            {reduced ? still : (
                <Suspense fallback={null}>
                    <ZScene running={visible && !settled} reduced={false} onSettled={() => setSettled(true)} fallback={still} />
                </Suspense>
            )}
        </div>
    );
}

export default function UkHero() {
    return (
        <Panel id="top" labelledBy="hero-title" from="right" first>
            <div data-uk-hero className="relative pt-7 pb-0 lg:grid lg:min-h-[clamp(38rem,calc(100svh-6.75rem),56rem)] lg:grid-cols-12 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:py-12">
                <p className="relative z-10 text-[15px] font-medium text-uk-fog sm:text-[16px] lg:col-span-6">{hero.eyebrow}</p>
                <h1
                    id="hero-title"
                    className={`${display} relative z-10 mt-6 text-[clamp(3.5rem,10.6vw,10.75rem)] leading-[0.92] text-uk-cream [text-shadow:0_2px_24px_rgb(16_13_16/0.55)] lg:col-span-12 lg:row-start-2 lg:mt-0 lg:self-center`}
                >
                    <span className="block whitespace-nowrap">{hero.headline[0]}</span>
                    <span className="block text-uk-orange">{hero.headline[1]}</span>
                </h1>
                <div className="relative z-10 mt-7 lg:col-span-6 lg:row-start-3 lg:mt-0">
                    <p className="max-w-[30rem] text-[18px] leading-[1.55] text-pretty text-uk-cream/85 lg:text-[19px]">
                        <strong className="block text-[21px] font-semibold text-uk-cream lg:text-[23px]">{hero.lead}</strong>
                        {hero.intro}
                    </p>
                    <div className="mt-7 flex flex-col items-start gap-x-7 gap-y-4 sm:flex-row sm:flex-wrap sm:items-center">
                        <EnquiryLink />
                        <a href="#work" className={`text-[17px] whitespace-nowrap text-uk-cream ${textLink}`}>
                            {cta.results}<span aria-hidden="true">&nbsp;↓</span>
                        </a>
                    </div>
                </div>
                <HeroZ />
            </div>
        </Panel>
    );
}
