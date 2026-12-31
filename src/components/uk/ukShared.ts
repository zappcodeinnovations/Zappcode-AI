import { useEffect } from 'react';

// Shared styles and helpers for the /uk/digital-marketing page.

/** Sora 600, set tight, for every headline. Set the size where it is used. */
export const display = 'font-uk-display font-semibold tracking-[-0.045em]';
/** The same 12 columns in every panel; the grid lines in Panel fall on every other column. */
export const columns = 'lg:grid lg:grid-cols-12 lg:gap-x-6';
/** Body copy: DM Sans with room between the lines. */
export const body = 'text-[17px] leading-[1.6] lg:text-[18px]';
/** currentColor keeps the ring visible on light and dark alike. */
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current';
/** One quick transition for every hover, selection and focus change. */
export const quick = 'transition-colors duration-180 ease-out motion-reduce:transition-none';
/** An underlined link, tall enough to tap, on any ground. */
export const textLink = `inline-flex min-h-11 items-center font-medium underline decoration-current/35 decoration-2 underline-offset-[6px] hover:decoration-uk-orange ${focusRing} ${quick}`;
/** The primary action: a square-edged block in the logo's orange. Canvas-coloured text on it reads at about 8:1. */
export const orangeButton = `inline-flex min-h-14 items-center justify-center gap-3 bg-uk-orange px-6 sm:whitespace-nowrap text-[17px] font-semibold text-uk-canvas hover:bg-uk-orange-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-uk-orange sm:text-[18px] ${quick}`;
export const container = 'mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12';

/** Every consultation button and link on the page goes here. */
export const ENQUIRY = '#enquiry';

/** British English for the page's language while it is open. */
export function usePageLanguage(lang: string) {
    useEffect(() => {
        const root = document.documentElement;
        const before = root.lang;
        root.lang = lang;
        return () => { root.lang = before; };
    }, [lang]);
}

/** The page loads after the browser has looked for the #hash, so a shared link to a section needs a hand. */
export function useHashOnArrival() {
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }, []);
}
