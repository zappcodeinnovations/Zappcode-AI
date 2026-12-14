import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { animate } from 'framer-motion';

/*
 * While the pinned frame fills the screen, one scroll gesture moves exactly one step, however hard the wheel,
 * trackpad or finger is flung. Past the first and last step the page scrolls as usual.
 */

const QUIET = 200;  // ms without a wheel event that ends a gesture
const HOLD = 1100;  // each step stays at least this long, time enough to see it arrive

const inOverlay = (target: EventTarget | null) => target instanceof Element && target.closest('[role="dialog"], .fixed.inset-0') !== null;
const jump = (top: number) => window.scrollTo({ top, behavior: 'instant' });

function measure(el: HTMLElement | null, count: number) {
    if (!el) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const end = top + el.offsetHeight - window.innerHeight;
    return { top, end, step: (end - top) / (count - 1) };
}

export function useStepScroll(track: RefObject<HTMLElement | null>, count: number, reduce: boolean) {
    const running = useRef<{ stop: () => void } | null>(null);
    const moving = useRef(false);
    const steppedAt = useRef(-Infinity);
    const lockAt = useRef<number | null>(null); // where the page is being held

    const glide = useCallback((to: number) => {
        running.current?.stop();
        steppedAt.current = performance.now();
        lockAt.current = to;
        if (reduce) {
            jump(to);
            return;
        }
        moving.current = true;
        running.current = animate(window.scrollY, to, { duration: 0.75, ease: [0.65, 0, 0.35, 1], onUpdate: jump, onComplete: () => { moving.current = false; } });
    }, [reduce]);

    useEffect(() => {
        let wheelAt = 0;
        let spent = false; // this wheel gesture has had its step
        let inputAt = -Infinity;
        let lastY = window.scrollY;
        let touchY = 0;
        let swiped = false;
        let cameFromOutside = false;

        const holding = () => moving.current || performance.now() - steppedAt.current < HOLD;
        const inside = (y: number, m: { top: number; end: number }) => y >= m.top - 2 && y <= m.end + 2;
        /** The step a move in this direction would land on, or null when it should leave the frame. */
        const neighbour = (dir: number, m: { top: number; step: number }) => {
            const at = (window.scrollY - m.top) / m.step;
            const next = dir > 0 ? Math.floor(at + 0.05) + 1 : Math.ceil(at - 0.05) - 1;
            return next >= 0 && next <= count - 1 ? m.top + next * m.step : null;
        };

        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inOverlay(e.target)) return;
            const m = measure(track.current, count);
            if (!m) return;
            const now = performance.now();
            if (now - wheelAt > QUIET) spent = false;
            wheelAt = inputAt = now;
            const dir = Math.sign(e.deltaY);
            const delta = Math.abs(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY);
            const y = window.scrollY;
            // a gesture that comes too soon is used up, so that its tail cannot take a step later
            if (holding()) spent = true;

            let to: number | null = null;
            if (y < m.top - 2) { if (dir > 0 && y + delta >= m.top) to = m.top; }           // arriving from above
            else if (y > m.end + 2) { if (dir < 0 && y - delta <= m.end) to = m.end; }      // arriving from below
            else to = neighbour(dir, m);

            if (to === null && !(spent && inside(y, m))) return;
            e.preventDefault();
            // inertia never counts again; neither does the faint last twitch of an earlier swipe
            if (!spent && to !== null && (delta >= 4 || !inside(y, m))) {
                spent = true;
                glide(to);
            }
        };

        const onTouchStart = (e: TouchEvent) => {
            touchY = e.touches[0].clientY;
            swiped = false;
            inputAt = performance.now();
            const m = measure(track.current, count);
            cameFromOutside = m !== null && !inside(window.scrollY, m);
        };
        const onTouchMove = (e: TouchEvent) => {
            inputAt = performance.now();
            const m = measure(track.current, count);
            if (!m || e.touches.length > 1 || inOverlay(e.target) || !inside(window.scrollY, m)) return;
            if (cameFromOutside) { // a swipe that brought the frame in only brings it in
                if (e.cancelable) e.preventDefault();
                return;
            }
            const travelled = touchY - e.touches[0].clientY;
            const to = neighbour(Math.sign(travelled), m);
            if (!swiped && to === null) return; // swiping on past the first or last step
            if (e.cancelable) e.preventDefault();
            if (!swiped && to !== null && Math.abs(travelled) > 36) {
                swiped = true;
                if (!holding()) glide(to);
            }
        };

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Home' || e.key === 'End') lockAt.current = null;
            const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey);
            const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
            if ((!down && !up) || inOverlay(e.target)) return;
            if (e.target instanceof Element && e.target.closest('input, textarea, select, button, [contenteditable="true"]')) return;
            const m = measure(track.current, count);
            if (!m || !inside(window.scrollY, m)) { inputAt = performance.now(); return; }
            const to = neighbour(down ? 1 : -1, m);
            if (to === null) return;
            e.preventDefault();
            if (!holding()) glide(to);
        };

        // Some scrolling cannot be cancelled: a fling that began outside the frame, or what is left of one.
        // It stops at the first step it reaches and is put back there for as long as it lasts.
        const onScroll = () => {
            const y = window.scrollY;
            const m = measure(track.current, count);
            if (m && !moving.current) {
                const locked = lockAt.current;
                const recent = performance.now() - inputAt < 2500;
                if (locked !== null && (holding() || (spent && performance.now() - wheelAt < QUIET))) {
                    if (Math.abs(y - locked) > 1) jump(locked);
                } else if (recent && ((lastY < m.top - 2 && y > m.top + 2) || (lastY > m.end + 2 && y < m.end - 2))) {
                    lockAt.current = lastY < m.top ? m.top : m.end;
                    steppedAt.current = performance.now();
                    spent = true;
                    jump(lockAt.current);
                }
            }
            lastY = window.scrollY;
        };
        // a press on the scrollbar, a link or a dot lets go of the page
        const onPointerDown = () => { lockAt.current = null; };

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('keydown', onKey);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('pointerdown', onPointerDown);
        return () => {
            running.current?.stop();
            moving.current = false;
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('pointerdown', onPointerDown);
        };
    }, [track, count, glide]);

    /** Jump straight to a step, for the dots. */
    return (i: number) => {
        const m = measure(track.current, count);
        if (m) glide(m.top + m.step * i);
    };
}
