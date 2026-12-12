import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';

export type Video = { src: string; poster?: string } | null;

// A product's demo video. While there is no video file yet, a card invites visitors to a live demo instead.
export default function DemoVideo({ video, caption = 'A short walk-through of the dashboard, the lead list and the reports.' }: { video: Video; caption?: string }) {
    if (video) {
        return (
            <video
                controls
                playsInline
                preload="metadata"
                poster={video.poster}
                src={video.src}
                className="aspect-video w-full rounded-[24px] border-2 border-slate-200 bg-black shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
            />
        );
    }
    return (
        <div className="relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden rounded-[24px] border-2 border-blue-100 bg-[#0B1030] bg-[radial-gradient(30rem_20rem_at_20%_10%,rgba(249,115,22,0.28),transparent),radial-gradient(30rem_22rem_at_90%_100%,rgba(37,99,235,0.4),transparent)] p-6 text-center text-white shadow-[0_24px_60px_rgba(15,23,42,0.2)]">
            <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10" aria-hidden="true">
                <Play size={26} className="ml-1 fill-white" />
            </span>
            <p className="font-display text-[1.6rem] leading-tight">Demo video</p>
            <p className="mt-2 max-w-sm text-[14.5px] text-slate-300">{caption}</p>
            <Link to="/book-demo" className="mt-5 rounded-full bg-white px-6 py-2.5 text-[14px] font-bold text-[#0B1030] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400">
                See it live: book a demo
            </Link>
        </div>
    );
}
