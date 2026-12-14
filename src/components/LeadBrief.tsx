import { Bot, Check, Clock, ShieldCheck, Zap } from 'lucide-react';

// The left side of the consultation window: the visitor's request writes itself into a brief as they type.

export type Lead = { name: string; email: string; company: string; industry: string; otherIndustry: string; size: string; challenge: string };

const rows: { key: Exclude<keyof Lead, 'otherIndustry'>; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'company', label: 'Company' },
    { key: 'industry', label: 'Industry' },
    { key: 'size', label: 'Size' },
    { key: 'challenge', label: 'Challenge' },
];

const perks = [
    { icon: Bot, text: '9 AI Agents', tone: '#EA580C' },
    { icon: Zap, text: '48h Deployment', tone: '#2563EB' },
    { icon: ShieldCheck, text: 'Enterprise Ready', tone: '#7C3AED' },
    { icon: Clock, text: '24/7 Support', tone: '#0E7490' },
];

export default function LeadBrief({ lead, ready }: { lead: Lead; ready: boolean }) {
    const filled = rows.filter((row) => lead[row.key].trim()).length;

    return (
        <>
            <div className="relative mt-6 overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-[0_18px_40px_rgba(37,99,235,0.12)]">
                <span aria-hidden="true" className="bg-gradient-brand absolute inset-x-0 top-0 h-[3px] origin-left transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `scaleX(${filled / rows.length})` }} />
                <div className="flex items-center justify-between gap-3 border-b border-blue-100 px-4 py-3">
                    <p className="text-[13px] font-bold text-slate-900">Your brief</p>
                    <p className={`flex items-center gap-1.5 text-[12px] font-semibold ${ready ? 'text-emerald-700' : 'text-slate-500'}`}>
                        <span aria-hidden="true" className={`h-2 w-2 rounded-full ${ready ? 'bg-emerald-500' : 'animate-pulse bg-blue-500 motion-reduce:animate-none'}`} />
                        {ready ? 'Ready to send' : `${filled} of ${rows.length} filled`}
                    </p>
                </div>
                <dl className="px-4 py-2">
                    {rows.map((row, i) => {
                        // "Other" is replaced by what the visitor says it is, once they have said it
                        const named = row.key === 'industry' && lead.industry === 'Other' && lead.otherIndustry.trim();
                        const value = named || lead[row.key].trim();
                        return (
                            <div key={row.key} className="flex min-h-8 items-center gap-3">
                                <span aria-hidden="true" className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color] duration-200 ${value ? 'border-blue-600 bg-blue-600 text-white' : 'border-dashed border-slate-300'}`}>
                                    <Check size={10} strokeWidth={4} className={`transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${value ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
                                </span>
                                <dt className="w-[74px] shrink-0 text-[12px] text-slate-500">{row.label}</dt>
                                <dd className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800">
                                    {value
                                        ? (row.key === 'size' ? `${value} people` : value)
                                        // a waiting line, a little different in length on every row
                                        : <span aria-hidden="true" className="block h-2 rounded-full bg-slate-100" style={{ width: `${72 - ((i * 17) % 40)}%` }} />}
                                </dd>
                            </div>
                        );
                    })}
                </dl>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-3">
                {perks.map((perk) => (
                    <li key={perk.text} className="flex items-center gap-2.5 text-[13px] font-bold text-slate-800">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: `${perk.tone}14`, color: perk.tone }}>
                            <perk.icon size={17} aria-hidden="true" />
                        </span>
                        {perk.text}
                    </li>
                ))}
            </ul>
        </>
    );
}
