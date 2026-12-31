import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';

// The visitor's choice of whether the navbar stays on screen, shared by the floating switch and
// the navbars, and remembered on their device.

const KEY = 'zc-navbar-pinned';
const listeners = new Set<() => void>();
let memory: string | null = null; // used when the browser blocks storage

function read() {
    try {
        return localStorage.getItem(KEY) ?? memory;
    } catch {
        return memory;
    }
}

function subscribe(changed: () => void) {
    listeners.add(changed);
    window.addEventListener('storage', changed); // another tab changed it
    return () => {
        listeners.delete(changed);
        window.removeEventListener('storage', changed);
    };
}

export function setNavPinned(on: boolean) {
    memory = on ? 'on' : 'off';
    try {
        localStorage.setItem(KEY, memory);
    } catch {
        /* the choice still holds until the page is closed */
    }
    listeners.forEach((changed) => changed());
}

export function useNavPinned() {
    const saved = useSyncExternalStore(subscribe, read);
    const { pathname } = useLocation();
    // until the visitor chooses, the ZappcodeAI+ page keeps its bar on screen, as it was designed to
    return saved ? saved === 'on' : pathname === '/products/demand-ai';
}

/** Whether the page is scrolled to its very top. */
export function useAtTop() {
    const [atTop, setAtTop] = useState(() => window.scrollY <= 10);
    const { pathname } = useLocation();

    useEffect(() => {
        const check = () => setAtTop(window.scrollY <= 10);
        const frame = requestAnimationFrame(check); // a new page starts scrolled to the top
        window.addEventListener('scroll', check, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', check);
        };
    }, [pathname]);

    return atTop;
}

/** Whether a navbar should be showing: always when pinned, otherwise only at the very top. */
export function useNavVisible() {
    const pinned = useNavPinned();
    const atTop = useAtTop();
    return pinned || atTop;
}
