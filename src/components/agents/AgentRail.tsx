import { ArrowLeft, ArrowRight, MousePointer2, type LucideIcon } from 'lucide-react';

// Steps through the agents from inside the detail section: previous and next buttons around the
// row of agents, with a mouse pointer that moves to the chosen one.

type Props = {
    crew: { name: string; short: string; icon: LucideIcon }[];
    at: number;
    /** Jump without travel, for keyboard picks. */
    instant: boolean;
    onPick: (index: number, keyboard: boolean) => void;
};

const step = 'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-[#0B1030]/20 px-5 text-[14px] font-bold transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#0B1030]/5 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600';

export default function AgentRail({ crew, at, instant, onPick }: Props) {
    const total = crew.length;
    const before = (at - 1 + total) % total;
    const after = (at + 1) % total;

    return (
        <div className="mx-auto mb-10 flex max-w-[1360px] flex-wrap items-center justify-between gap-x-6 gap-y-4 lg:flex-nowrap">
            <div className="relative w-full lg:order-2 lg:flex-1">
                <div className="grid grid-cols-9">
                    {crew.map(({ name, icon: Icon }, i) => (
                        <button
                            key={name}
                            type="button"
                            aria-label={name}
                            aria-current={i === at}
                            title={name}
                            onClick={(e) => onPick(i, e.detail === 0)}
                            className="group flex h-11 cursor-pointer items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600"
                        >
                            <span className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-200 group-hover:border-blue-600 sm:h-10 sm:w-10 ${i === at ? 'border-transparent bg-gradient-brand text-white' : 'border-slate-200 bg-white text-[#0B1030]'}`}>
                                <Icon size={17} aria-hidden="true" />
                            </span>
                        </button>
                    ))}
                </div>
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-1/2 flex justify-center transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
                    style={{ width: `${100 / total}%`, transform: `translateX(${at * 100}%)`, transitionDuration: instant ? '0ms' : undefined }}
                >
                    <MousePointer2 size={26} className="translate-x-3 translate-y-1 fill-[#0F172A] text-white drop-shadow-md" />
                </span>
            </div>
            <button type="button" onClick={(e) => onPick(before, e.detail === 0)} className={`${step} lg:order-1`}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span className="sr-only">Previous agent: </span>
                {crew[before].short}
            </button>
            <button type="button" onClick={(e) => onPick(after, e.detail === 0)} className={`${step} lg:order-3`}>
                <span className="sr-only">Next agent: </span>
                {crew[after].short}
                <ArrowRight size={16} aria-hidden="true" />
            </button>
        </div>
    );
}
