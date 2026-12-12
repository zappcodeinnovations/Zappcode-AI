import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Camera, Check, Coffee, MapPin, Pause, Play, Plane, UserRound } from 'lucide-react';

// A working day in the ZEMS app, played on a phone. Every name, time and figure is a made-up example.

function Row({ title, note, tag, tone = '#0D9488' }: { title: string; note: string; tag: string; tone?: string }) {
    return (
        <p className="ai-in flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5">
            <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-slate-900">{title}</span>
                <span className="block text-[11px] text-slate-500">{note}</span>
            </span>
            <span className="shrink-0 rounded-full px-2 py-1 text-[10.5px] font-bold" style={{ color: tone, background: `${tone}17` }}>{tag}</span>
        </p>
    );
}

function Done({ children }: { children: ReactNode }) {
    return (
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-teal-700 py-3 text-[13px] font-bold text-white">
            <Check size={16} aria-hidden="true" /> {children}
        </p>
    );
}

function PunchIn() {
    return (
        <>
            {/* The office zone: the dot is the employee, inside the allowed circle. */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#E8EEF9] bg-[linear-gradient(#d7dfee_1px,transparent_1px),linear-gradient(90deg,#d7dfee_1px,transparent_1px)] bg-[size:28px_28px]">
                <span className="absolute h-36 w-36 rounded-full border-2 border-dashed border-orange-500 bg-orange-500/10" />
                <span className="absolute h-14 w-14 rounded-full bg-orange-500/25 motion-safe:animate-ping" />
                <MapPin size={34} className="relative -mt-6 fill-orange-500 text-white" aria-hidden="true" />
                <span className="absolute bottom-2 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-teal-700 shadow">Inside office zone</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-slate-500"><UserRound size={26} aria-hidden="true" /></span>
                <span className="flex-1 text-[12px] text-slate-600">Selfie taken as proof</span>
                <Camera size={18} className="text-orange-600" aria-hidden="true" />
            </div>
            <Done>Punched in</Done>
        </>
    );
}

function TaskSheet() {
    return (
        <>
            <Row title="Checkout screen" note="Web shop · 10:00 – 13:00" tag="5 points" tone="#2563EB" />
            <Row title="Bug fixes" note="Mobile app · 14:00 – 16:00" tag="Carried over" tone="#EA580C" />
            <Row title="Test report" note="Web shop · 16:00 – 18:00" tag="3 points" tone="#7C3AED" />
            <p className="mt-auto rounded-2xl bg-slate-900 px-3 py-3 text-center text-[12px] font-semibold text-white">Sent to team leader for review</p>
        </>
    );
}

function Break() {
    return (
        <>
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full" style={{ background: 'conic-gradient(#EA580C 0 60%, #E2E8F0 0)' }}>
                    <span className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#F8FAFC]">
                        <Coffee size={22} className="text-orange-600" aria-hidden="true" />
                        <span className="mt-1 text-[26px] font-bold tabular-nums text-slate-900">18:00</span>
                        <span className="text-[11px] text-slate-500">of 30 minutes</span>
                    </span>
                </div>
            </div>
            <p className="rounded-2xl border border-orange-200 bg-orange-50 px-3 py-3 text-[12px] text-orange-800">You get a reminder if the break runs long.</p>
        </>
    );
}

function Leave() {
    return (
        <>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Plane size={20} className="text-blue-600" aria-hidden="true" />
                <p className="mt-2 text-[15px] font-bold text-slate-900">Half-day leave</p>
                <p className="text-[12px] text-slate-500">Friday, second half</p>
            </div>
            <Row title="Casual leave" note="Balance after this" tag="6.5 days" tone="#2563EB" />
            <Row title="Reporting manager" note="From the web or the app" tag="Approved" />
            <div className="mt-auto"><Done>Leave approved</Done></div>
        </>
    );
}

function PunchOut() {
    return (
        <>
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl bg-slate-900 text-white">
                <span className="text-[12px] text-slate-400">Worked today</span>
                <span className="text-[40px] font-bold tabular-nums">8h 10m</span>
                <span className="text-[12px] text-teal-300">3 tasks on the sheet</span>
            </div>
            <Row title="This month" note="Attendance for payroll" tag="21 days" tone="#7C3AED" />
            <Done>Punched out</Done>
        </>
    );
}

const scenes = [
    { time: '09:30', title: 'Punch in', Screen: PunchIn },
    { time: '10:00', title: 'Task sheet', Screen: TaskSheet },
    { time: '13:15', title: 'Break', Screen: Break },
    { time: '15:40', title: 'Leave', Screen: Leave },
    { time: '18:30', title: 'Punch out', Screen: PunchOut },
];

export default function PhoneDay() {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.4 });
    const reduced = useReducedMotion();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const running = inView && !paused && !reduced;
    const { Screen, title, time } = scenes[active];

    useEffect(() => {
        if (!running) return;
        const next = setTimeout(() => setActive((i) => (i + 1) % scenes.length), 3600);
        return () => clearTimeout(next);
    }, [running, active]);

    return (
        <div ref={ref} className="flex flex-col items-center gap-5">
            <div className="w-[min(300px,82vw)] rounded-[44px] border border-white/20 bg-[#05060F] p-3 shadow-[0_40px_90px_rgba(0,0,0,0.55),0_0_60px_rgba(234,88,12,0.25)]">
                <div className="flex h-[clamp(430px,calc(100svh-17rem),540px)] flex-col overflow-hidden rounded-[34px] bg-[#F8FAFC]">
                    <div className="bg-linear-to-br from-orange-500 to-orange-700 px-5 pb-4 pt-3 text-white">
                        <span aria-hidden="true" className="mx-auto mb-3 block h-1.5 w-16 rounded-full bg-black/30" />
                        <p className="flex items-baseline justify-between text-[11px] opacity-90"><span translate="no">ZEMS</span><span>Example</span></p>
                        <p className="flex items-baseline justify-between"><span className="text-[19px] font-bold">{title}</span><span className="text-[13px] tabular-nums">{time}</span></p>
                    </div>
                    <div key={active} className="ai-in flex min-h-0 flex-1 flex-col gap-2.5 p-3">
                        <Screen />
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
                {scenes.map((scene, i) => (
                    <button
                        key={scene.title}
                        type="button"
                        onClick={() => { setActive(i); setPaused(true); }}
                        aria-current={i === active ? 'step' : undefined}
                        aria-label={`${scene.time} ${scene.title}`}
                        className={`cursor-pointer rounded-full px-2.5 py-1.5 text-[12px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${i === active ? 'bg-orange-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}
                    >
                        {scene.time}
                    </button>
                ))}
                {!reduced && (
                    <button
                        type="button"
                        onClick={() => setPaused((v) => !v)}
                        aria-label={paused ? 'Play the work day' : 'Pause the work day'}
                        className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10"
                    >
                        {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                    </button>
                )}
            </div>
        </div>
    );
}
