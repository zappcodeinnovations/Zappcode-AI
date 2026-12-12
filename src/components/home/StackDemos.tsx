import type { ReactNode } from 'react';

// Moving examples shown inside the product panel. `beat` counts up about once a second.
// Each example plays once, then holds its result until the panel moves on.
// All names and figures are made-up examples.

type Props = { beat: number };

// Eases new words in whenever the text changes.
function Fade({ text }: { text: string }) {
    return <span key={text} className="ai-in inline-block" style={{ animationDuration: '0.9s' }}>{text}</span>;
}

function Screen({ title, status, label, children }: { title: string; status: string; label: string; children: ReactNode }) {
    return (
        <div role="img" aria-label={`Example: ${label}`} className="flex h-full min-h-[208px] flex-col overflow-hidden rounded-2xl bg-[#07081A] px-4 py-3 lg:min-h-0 font-mono text-[12px] text-slate-300 md:px-6 md:text-[13px]">
            <div className="flex justify-between gap-3 border-b border-white/10 pb-2.5">
                <span className="text-slate-400">{title}</span>
                <span className="text-right text-cyan-300"><Fade text={status} /></span>
            </div>
            <div className="flex flex-1 flex-col justify-center gap-2 [@media(max-height:700px)]:gap-1">{children}</div>
        </div>
    );
}

// A row of small squares, `filled` of them coloured.
function Blocks({ filled, total, colour }: { filled: number; total: number; colour: (index: number) => string }) {
    return (
        <span className="flex flex-1 gap-[3px]">
            {Array.from({ length: total }, (_, i) => (
                <span
                    key={i}
                    className="h-4 flex-1 rounded-[4px] transition-colors duration-700"
                    style={{ backgroundColor: i < filled ? colour(i) : 'rgba(255,255,255,0.09)' }}
                />
            ))}
        </span>
    );
}

const days = [
    [['In', 'Punched in inside the office zone'], ['Tasks', '1 task carried over from yesterday'], ['Leave', 'Request awaiting approval']],
    [['Tasks', 'Task sheet submitted'], ['Leave', 'Approved by the manager'], ['Out', 'Punched out, 8 hours logged']],
];

export function TeamScreen({ beat }: Props) {
    const step = Math.min(beat, days.length * 3 - 1);
    const rows = days[Math.floor(step / 3)];
    return (
        <Screen title="Work day" status="Example" label="punch in, task sheet and a leave request through a working day">
            {rows.map(([tag, text], i) => (
                <p
                    key={i}
                    className={`flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors md:gap-4 md:px-3 md:py-2.5 [@media(max-height:700px)]:py-1 duration-700 ${step % 3 === i ? 'bg-orange-500 text-[#07081A]' : ''}`}
                >
                    <span className="w-11 shrink-0 opacity-70"><Fade text={tag} /></span>
                    <span><Fade text={text} /></span>
                </p>
            ))}
        </Screen>
    );
}

const weeks = [220, 260, 340, 380];

export function ForecastScreen({ beat }: Props) {
    const step = Math.min(beat, 5);
    return (
        <Screen
            title="Demand, next 4 weeks"
            status={step < 5 ? 'Forecasting' : 'Reorder by week 3'}
            label="a four week demand forecast passing the stock on hand in week three"
        >
            {weeks.map((units, i) => {
                const shown = Math.max(0.25, Math.min(1, (step + 2 - i) / 2));
                return (
                    <p key={units} className="flex items-center gap-3">
                        <span className="w-12 shrink-0 text-slate-400">Wk {i + 1}</span>
                        {/* Squares past the stock on hand turn orange. */}
                        <Blocks filled={Math.round((units / 20) * shown)} total={20} colour={(b) => (b < 15 ? '#3B82F6' : '#F97316')} />
                        <span className="w-9 shrink-0 text-right tabular-nums">{Math.round(units * shown)}</span>
                    </p>
                );
            })}
        </Screen>
    );
}

const invoices = [
    { id: 'INV-1041', amount: '₹48,000', status: 'Paid', tone: 'text-slate-400' },
    { id: 'INV-1042', amount: '₹1,12,000', status: 'Due Friday', tone: 'text-cyan-300' },
    { id: 'INV-1043', amount: '₹76,500', status: 'Likely late', tone: 'text-orange-300' },
];

export function InvoiceScreen({ beat }: Props) {
    const step = Math.min(beat, 3);
    return (
        <Screen
            title="Invoices"
            status={step < 3 ? 'Checking' : '1 payment at risk'}
            label="three invoices checked in turn, one flagged as likely to be paid late"
        >
            {invoices.map((invoice, i) => (
                <p
                    key={invoice.id}
                    className={`grid grid-cols-[1fr_1fr_1fr] items-center gap-2 rounded-xl border px-3 py-2.5 [@media(max-height:700px)]:py-1 transition-colors duration-700 ${Math.min(step, invoices.length - 1) === i ? 'border-cyan-300 bg-cyan-300/10' : 'border-transparent bg-white/5'}`}
                >
                    <span translate="no">{invoice.id}</span>
                    <span className="text-right tabular-nums">{invoice.amount}</span>
                    <span className={`text-right ${step >= i ? invoice.tone : 'text-slate-500'}`}><Fade text={step >= i ? invoice.status : 'Waiting'} /></span>
                </p>
            ))}
        </Screen>
    );
}

const leads = [
    { name: 'Distributor', score: 92 },
    { name: 'Retail chain', score: 74 },
    { name: 'Walk-in', score: 38 },
];

export function LeadScreen({ beat }: Props) {
    const step = Math.min(beat, 4);
    const shown = Math.min(1, (step + 2) / 6);
    return (
        <Screen
            title="Leads by score"
            status={step < 4 ? 'Scoring' : 'Call the distributor first'}
            label="three leads scored, with the distributor highest"
        >
            {leads.map((lead, i) => (
                <p key={lead.name} className="flex items-center gap-3 py-1">
                    <span className={`w-24 shrink-0 ${i === 0 && step >= 4 ? 'text-orange-300' : ''}`}>{lead.name}</span>
                    <Blocks filled={Math.round((lead.score / 5) * shown)} total={20} colour={() => (i === 0 ? '#F97316' : '#8B5CF6')} />
                    <span className="w-7 shrink-0 text-right tabular-nums">{Math.round(lead.score * shown)}</span>
                </p>
            ))}
        </Screen>
    );
}
