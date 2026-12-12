import type { ReactNode } from 'react';

// Homepage section frame: thin side rails with a cross where sections meet.

const tones = {
    night: { section: 'bg-[#07081A] text-white', rail: 'border-white/10', cross: 'text-white/40' },
    paper: { section: 'bg-[#F4F5FA] text-[#0B1030]', rail: 'border-[#0B1030]/10', cross: 'text-[#0B1030]/40' },
};

type Props = {
    tone: keyof typeof tones;
    id?: string;
    className?: string;
    children: ReactNode;
    /** Decoration that fills the whole section, behind the content. */
    backdrop?: ReactNode;
};

export function Section({ tone, id, className = 'py-20 md:py-32', children, backdrop }: Props) {
    const t = tones[tone];
    return (
        <section id={id} className={`${t.section} ${backdrop ? 'relative overflow-x-clip ' : ''}scroll-mt-4 px-3 md:px-8`}>
            {backdrop}
            <div className={`relative mx-auto max-w-[1320px] border-x ${t.rail} px-4 md:px-10 ${className}`}>
                <span aria-hidden="true" className={`absolute -left-[5px] -top-[10px] select-none text-[18px] leading-none ${t.cross}`}>+</span>
                <span aria-hidden="true" className={`absolute -right-[5px] -top-[10px] select-none text-[18px] leading-none ${t.cross}`}>+</span>
                {children}
            </div>
        </section>
    );
}
