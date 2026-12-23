import { useEffect, useRef } from 'react';

const MAX_ZOOM = 1.4;
const ROOM = 80 + 28; // navbar above, breathing space below
const WIDTH = 1280; // matches .ld-wrap and the site footer

/**
 * Enlarges each section's content, as one piece, until it nearly fills the window.
 * Spacing inside the content keeps its proportions, and the left and right edges stay put.
 */
export function useFitSections<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let frame = 0;

    const fit = () => {
      for (const wrap of root.querySelectorAll<HTMLElement>(':scope > section:not(.ld-hero) > .ld-wrap')) {
        const apply = (z: number) => {
          wrap.style.zoom = z === 1 ? '' : String(z);
          wrap.style.maxWidth = z === 1 ? '' : `${WIDTH / z}px`;
        };
        apply(1);
        if (window.innerWidth < 1024) continue;
        const room = window.innerHeight - ROOM;
        let z = Math.min(MAX_ZOOM, room / wrap.offsetHeight);
        // bigger type wraps onto more lines, so step back until it really fits
        for (; z > 1; z -= 0.04) {
          apply(Math.round(z * 100) / 100);
          if (wrap.getBoundingClientRect().height <= room) break;
        }
        if (z <= 1) apply(1);
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    schedule();
    document.fonts.ready.then(schedule);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return ref;
}
