import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import clockIn from '../../assets/zems-app/clock-in.webp';
import clockOut from '../../assets/zems-app/clock-out.webp';
import breakTime from '../../assets/zems-app/break.webp';
import leave from '../../assets/zems-app/leave.webp';
import taskSheet from '../../assets/zems-app/task-sheet.webp';

// Real screens of the ZEMS app, played one after another on a single phone.

const screens = [
    { name: 'Clock in', src: clockIn, alt: 'ZEMS app home screen, ready to punch in, with a slide to punch in button' },
    { name: 'Task sheet', src: taskSheet, alt: 'ZEMS app daily task sheet with the sheets approved by the reviewer' },
    { name: 'Break time', src: breakTime, alt: 'ZEMS app home screen on a break, with a timer and an end break button' },
    { name: 'Leave', src: leave, alt: 'ZEMS app list of leave requests, one pending and two approved' },
    { name: 'Clock out', src: clockOut, alt: 'ZEMS app home screen while working, showing the time worked today, a start break button and a slide to punch out button' },
];

const SHOWN_FOR = 4200; // milliseconds on each screen

export default function AppScreens() {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.4 });
    const reduced = useReducedMotion();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const running = inView && !paused && !reduced;

    useEffect(() => {
        if (!running) return;
        const next = setTimeout(() => setActive((i) => (i + 1) % screens.length), SHOWN_FOR);
        return () => clearTimeout(next);
    }, [running, active]);

    return (
        <div ref={ref} className="flex flex-col items-center gap-5">
            <div className="relative">
                {/* every screen stays loaded and fades in place, so the phone itself never moves */}
                <div className="relative aspect-[600/1236] h-[clamp(430px,calc(100svh-15rem),580px)] drop-shadow-[0_30px_40px_rgba(15,23,42,0.3)]">
                    {screens.map(({ name, src, alt }, i) => (
                        <img
                            key={name}
                            src={src}
                            alt={i === active ? alt : ''}
                            aria-hidden={i !== active}
                            draggable={false}
                            loading={i === 0 ? 'eager' : 'lazy'}
                            className={`absolute inset-0 h-full w-full transition-[opacity,scale] duration-500 ease-out motion-reduce:transition-none ${i === active ? 'scale-100 opacity-100' : 'scale-[0.985] opacity-0'}`}
                        />
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
                {screens.map((screen, i) => (
                    <button
                        key={screen.name}
                        type="button"
                        onClick={() => { setActive(i); setPaused(true); }}
                        aria-current={i === active ? 'step' : undefined}
                        className={`cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${i === active ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'}`}
                    >
                        {screen.name}
                    </button>
                ))}
                {!reduced && (
                    <button
                        type="button"
                        onClick={() => setPaused((v) => !v)}
                        aria-label={paused ? 'Play the app tour' : 'Pause the app tour'}
                        className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                    </button>
                )}
            </div>
        </div>
    );
}
