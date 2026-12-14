import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PanelTop } from 'lucide-react';
import { setNavPinned, useNavPinned } from './navPin';

// A floating switch on every page for keeping the navbar on screen. Like an accessibility tab, it
// can be swiped against the edge, where it waits as a dim handle until it is tapped again.

const TUCKED_KEY = 'zc-navbar-switch-tucked';

const readTucked = () => {
    try {
        return localStorage.getItem(TUCKED_KEY) === 'yes';
    } catch {
        return false;
    }
};

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export default function NavToggle() {
    const pinned = useNavPinned();
    const [tucked, setTucked] = useState(readTucked);
    const swiped = useRef(false); // a swipe must not also count as a click
    // Two pages need it out of the way: on a phone the ZappKode page has words along the bottom, so it sits up
    // under the bar; on About it drops to the very bottom, clear of the team frame's chips and dots.
    const { pathname } = useLocation();
    const place = pathname === '/about-zappkode' ? 'bottom-24 max-md:top-20 max-md:bottom-auto'
        : pathname === '/about' ? 'bottom-3' : 'bottom-24';

    // Keep jumps to a section from landing underneath a bar that stays on screen.
    useEffect(() => {
        document.documentElement.style.scrollPaddingTop = pinned ? '72px' : '';
    }, [pinned]);

    const tuck = (next: boolean) => {
        setTucked(next);
        try {
            localStorage.setItem(TUCKED_KEY, next ? 'yes' : 'no');
        } catch {
            /* not remembered, nothing else to do */
        }
    };

    if (tucked) {
        return (
            <button
                type="button"
                onClick={() => tuck(false)}
                aria-label="Show the navbar switch"
                className={`${focusRing} ${place} fixed right-0 z-[55] flex h-12 w-7 cursor-pointer items-center justify-center rounded-l-xl border border-r-0 border-slate-200 bg-white text-[#0B1030] opacity-55 shadow-lg transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100`}
            >
                <ChevronLeft size={18} aria-hidden="true" />
            </button>
        );
    }

    return (
        <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.9 }}
            dragSnapToOrigin
            onPointerDown={() => { swiped.current = false; }}
            onDragStart={() => { swiped.current = true; }}
            onDragEnd={(_, { offset, velocity }) => { if (offset.x > 40 || velocity.x > 300) tuck(true); }}
            className={`${place} fixed right-0 z-[55] flex touch-pan-y items-center gap-1 rounded-l-full border border-r-0 border-slate-200 bg-white py-1.5 pl-1.5 pr-1 text-[#0B1030] opacity-80 shadow-lg transition-opacity duration-200 hover:opacity-100 has-[:focus-visible]:opacity-100`}
        >
            <button
                type="button"
                role="switch"
                aria-checked={pinned}
                aria-label="Keep the navbar on screen"
                title={pinned ? 'Navbar always shows' : 'Navbar shows only at the top'}
                onClick={() => { if (!swiped.current) setNavPinned(!pinned); }}
                className={`${focusRing} flex min-h-9 cursor-pointer items-center gap-2 rounded-full px-2`}
            >
                <PanelTop size={17} aria-hidden="true" />
                <span className="text-[13px] font-bold">Navbar</span>
                <span aria-hidden="true" className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200 ${pinned ? 'bg-blue-600' : 'bg-slate-300'}`}>
                    <span className={`h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${pinned ? 'translate-x-4' : 'translate-x-0'}`} />
                </span>
            </button>
            <button
                type="button"
                onClick={() => { if (!swiped.current) tuck(true); }}
                aria-label="Move the navbar switch to the side"
                className={`${focusRing} flex h-9 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100`}
            >
                <ChevronRight size={17} aria-hidden="true" />
            </button>
        </motion.div>
    );
}
