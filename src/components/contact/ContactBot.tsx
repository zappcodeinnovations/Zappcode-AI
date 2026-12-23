import { useEffect, useRef } from 'react';

export type BotMood = 'idle' | 'reading' | 'ready' | 'sent' | 'oops';

/** The receiver at the end of the line. Its eyes follow the pointer, or look at the form while you type. */
export default function ContactBot({ mood, signal }: { mood: BotMood; signal: number }) {
    const box = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const look = (e: PointerEvent) => {
            const svg = box.current;
            if (!svg) return;
            const r = svg.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height * 0.42);
            const far = Math.max(Math.hypot(dx, dy), 1);
            const reach = Math.min(far / 40, 7);
            svg.style.setProperty('--look-x', `${(dx / far) * reach}px`);
            svg.style.setProperty('--look-y', `${(dy / far) * reach}px`);
        };
        window.addEventListener('pointermove', look, { passive: true });
        return () => window.removeEventListener('pointermove', look);
    }, []);

    const lamp = mood === 'sent' ? '#22C55E' : mood === 'oops' ? '#EF4444' : mood === 'ready' ? '#F97316' : '#0EA5E9';

    return (
        <svg ref={box} viewBox="0 0 240 230" className="mx-auto w-full max-w-[240px] lg:max-w-[min(190px,24vh)]" aria-hidden="true">
            <line x1="120" y1="48" x2="120" y2="22" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            {/* a new key restarts the ring, once for every letter typed */}
            {signal > 0 && <circle key={signal} className="contact-ping" cx="120" cy="18" r="9" fill="none" stroke={lamp} strokeWidth="2" />}
            <circle cx="120" cy="18" r="8" fill={lamp} />
            <rect x="14" y="92" width="18" height="46" rx="9" fill="#0F172A" />
            <rect x="208" y="92" width="18" height="46" rx="9" fill="#0F172A" />
            <rect x="28" y="46" width="184" height="140" rx="52" fill="#fff" stroke="#0F172A" strokeWidth="4" />
            <rect x="48" y="72" width="144" height="82" rx="34" fill="#0F172A" />
            <g style={{ transform: 'translate(var(--look-x, 0px), var(--look-y, 0px))', transition: 'transform 160ms cubic-bezier(0.23,1,0.32,1)' }} fill="none" stroke={lamp} strokeWidth="7" strokeLinecap="round">
                {mood === 'sent' ? (
                    <path d="M78 112q12 -14 24 0M138 112q12 -14 24 0" />
                ) : (
                    <g className="contact-blink" fill={lamp} stroke="none">
                        <rect x="80" y="96" width="20" height="28" rx="10" />
                        <rect x="140" y="96" width="20" height="28" rx="10" />
                    </g>
                )}
                <path d={mood === 'sent' || mood === 'ready' ? 'M104 135q16 14 32 0' : mood === 'oops' ? 'M106 141q14 -10 28 0' : 'M108 137h24'} strokeWidth="5" />
            </g>
            <path d="M76 214q0 -22 22 -22h44q22 0 22 22" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </svg>
    );
}
