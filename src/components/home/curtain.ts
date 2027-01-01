import { useSyncExternalStore } from 'react';

// The opening film plays once, when the site is opened or reloaded on the homepage.
// Coming to the homepage later by a link does not replay it.

const LONGEST = 11_000; // whatever happens to the film, the homepage never waits longer than this

const due =
    window.location.pathname === '/' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    'WebGLRenderingContext' in window;

let played = !due;
let open = !due; // true once the homepage is coming into view
const listeners = new Set<() => void>();

export const curtainDue = () => !played;

export const curtainPlayed = () => { played = true; };

/** The homepage is coming into view: its headline may start moving. */
export function openCurtain() {
    if (open) return;
    open = true;
    document.documentElement.classList.remove('opening-due');
    listeners.forEach((changed) => changed());
}

if (due) window.setTimeout(openCurtain, LONGEST);
else document.documentElement.classList.remove('opening-due'); // set in index.html, before the first paint

function subscribe(changed: () => void) {
    listeners.add(changed);
    return () => { listeners.delete(changed); };
}

export const useCurtainOpen = () => useSyncExternalStore(subscribe, () => open);
