import type { ReactNode } from 'react';

// Static illustrations of each product at work. The figures are examples, not real data.
// Cyan/blue marks what the product reports, orange marks what needs a person's attention.
// `light` is for white surfaces (the products menu); the default is for dark ones.

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

type Look = { light?: boolean };

const row = (light?: boolean) => (light ? 'border border-slate-200 bg-white shadow-sm' : 'bg-white/5');
const info = (light?: boolean) => (light ? 'font-semibold text-blue-700' : 'text-sky-300');
const warn = (light?: boolean) => (light ? 'font-semibold text-orange-700' : 'text-orange-300');

function Window({ label, light, children }: Look & { label: string; children: ReactNode }) {
    return (
        <div
            role="img"
            aria-label={`Example: ${label}`}
            className={`relative flex h-full flex-col justify-center gap-2 overflow-hidden rounded-xl px-4 pb-3 pt-7 text-[13px] leading-snug ${light ? 'text-slate-700' : 'border border-white/10 bg-[#060B26] text-slate-300'}`}
        >
            <span className={`absolute right-3 top-2 text-[11px] ${light ? 'text-slate-500' : 'text-slate-400'}`}>Example</span>
            {children}
        </div>
    );
}

const workDay = [
    { item: 'Punch in', status: 'Inside office zone', tone: info },
    { item: 'Task sheet', status: '1 task carried over', tone: info },
    { item: 'Leave request', status: 'Awaiting approval', tone: warn },
];

export function HrmsDemo({ light }: Look) {
    return (
        <Window light={light} label="a work day showing punch in, the task sheet and a leave request awaiting approval">
            {workDay.map((entry, i) => (
                <p key={entry.item} className={`ai-in flex justify-between gap-3 rounded-lg px-3 py-1.5 ${row(light)}`} style={delay(i * 200)}>
                    <span>{entry.item}</span>
                    <span className={`text-right ${entry.tone(light)}`}>{entry.status}</span>
                </p>
            ))}
        </Window>
    );
}

export function DemandDemo({ light }: Look) {
    const forecast = light ? '#2563EB' : '#38BDF8';
    return (
        <Window light={light} label="a four week demand forecast that advises reordering by week three">
            <svg viewBox="0 0 300 90" preserveAspectRatio="none" className="min-h-0 w-full flex-1">
                <polyline
                    points="0,70 30,62 60,66 90,50 120,56 150,42"
                    fill="none" stroke={light ? '#475569' : '#CBD5E1'} strokeWidth="2" vectorEffect="non-scaling-stroke"
                />
                <g className="ai-in" style={delay(300)}>
                    <path d="M150,42 L200,22 L250,18 L300,0 L300,34 L250,46 L200,42 Z" fill={forecast} fillOpacity="0.16" />
                    <polyline
                        points="150,42 200,32 250,32 300,16"
                        fill="none" stroke={forecast} strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke"
                    />
                </g>
            </svg>
            <p className={`ai-in ${warn(light)}`} style={delay(600)}>Reorder by week 3 to stay in stock.</p>
        </Window>
    );
}

const invoices = [
    { id: 'INV-1041', status: 'Paid', tone: (light?: boolean) => (light ? 'text-slate-500' : 'text-slate-400') },
    { id: 'INV-1042', status: 'Due Friday', tone: info },
    { id: 'INV-1043', status: 'Likely late', tone: warn },
];

export function BillingDemo({ light }: Look) {
    return (
        <Window light={light} label="a list of invoices with one flagged as likely to be paid late">
            {invoices.map((invoice, i) => (
                <p
                    key={invoice.id}
                    className={`ai-in flex justify-between rounded-lg px-3 py-1.5 tabular-nums ${row(light)}`}
                    style={delay(i * 200)}
                >
                    <span translate="no">{invoice.id}</span>
                    <span className={invoice.tone(light)}>{invoice.status}</span>
                </p>
            ))}
        </Window>
    );
}

const leads = [
    { name: 'Distributor', score: 92, bar: ['bg-orange-400', 'bg-orange-500'] },
    { name: 'Retail chain', score: 74, bar: ['bg-sky-400', 'bg-blue-600'] },
    { name: 'Walk-in', score: 38, bar: ['bg-slate-500', 'bg-slate-400'] },
];

export function CrmDemo({ light }: Look) {
    return (
        <Window light={light} label="leads ranked by score, with the distributor to be called first">
            {leads.map((lead, i) => (
                <div key={lead.name} className="flex items-center gap-3">
                    <span className="w-24 shrink-0">{lead.name}</span>
                    <span className={`h-1.5 flex-1 overflow-hidden rounded-full ${light ? 'bg-slate-200' : 'bg-white/10'}`}>
                        <span
                            className={`ai-grow block h-full rounded-full ${lead.bar[light ? 1 : 0]}`}
                            style={{ width: `${lead.score}%`, ...delay(i * 150) }}
                        />
                    </span>
                    <span className="w-6 text-right tabular-nums">{lead.score}</span>
                </div>
            ))}
            <p className={`ai-in ${warn(light)}`} style={delay(600)}>Call the distributor first.</p>
        </Window>
    );
}
