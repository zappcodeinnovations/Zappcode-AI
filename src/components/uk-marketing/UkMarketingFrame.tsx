import type { ReactNode } from 'react';
import Footer from '../Footer';
import Navbar from '../Navbar';
import UkHero from '../uk/UkHero';

/** The homepage's Navbar and Footer around the UK hero, with the page's own sections between them. */
export default function UkMarketingFrame({ children }: { children: ReactNode }) {
    return (
        <div data-uk-page className="min-h-svh bg-uk-canvas font-dm-sans text-uk-cream antialiased selection:bg-uk-orange selection:text-uk-canvas">
            <a href="#main" className="sr-only z-[60] bg-white px-4 py-3 text-uk-canvas focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
                Skip to content
            </a>
            <Navbar transparent />
            <main id="main">
                <UkHero />
                {children}
            </main>
            <Footer />
        </div>
    );
}
