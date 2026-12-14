import type { ReactNode } from 'react';
import { Check, TriangleAlert } from 'lucide-react';

// What each agent's screen looks like. Every figure here is made-up example data.

function Screen({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex h-full min-h-[340px] flex-col overflow-hidden rounded-xl bg-white border border-slate-200 text-[#0B1030] shadow-[0_24px_60px_rgba(11,16,48,0.10)]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-[14px] font-bold">{title}</p>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">Example</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">{children}</div>
        </div>
    );
}

function Tiles({ items }: { items: [string, string][] }) {
    return (
        <dl className="grid grid-cols-3 gap-2">
            {items.map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse justify-end rounded-lg bg-slate-100 px-3 py-2">
                    <dt className="text-[11px] leading-snug text-slate-600">{label}</dt>
                    <dd className="text-[18px] font-extrabold tabular-nums">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** The one thing the agent suggests, set apart under its numbers. */
function Suggestion({ children }: { children: ReactNode }) {
    return <p className="mt-auto rounded-lg bg-[#0F172A] px-3 py-2.5 text-[13px] leading-relaxed text-white">{children}</p>;
}

function Table({ columns, rows }: { columns: string[]; rows: string[][] }) {
    return (
        <table className="w-full text-left text-[13px]">
            <thead>
                <tr className="border-b-2 border-[#0F172A] text-[11px] text-slate-600">
                    {columns.map((c) => <th key={c} scope="col" className="py-1.5 pr-3 font-semibold last:pr-0">{c}</th>)}
                </tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={row[0]} className="border-b border-slate-200 last:border-0">
                        {row.map((cell, i) => <td key={columns[i]} className="py-2.5 pr-3 tabular-nums last:pr-0">{cell}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function Forecast() {
    return (
        <Screen title="Running shoe, West region">
            <Tiles items={[['Next 30 days', '4,820'], ['Likely range', '4.4k–5.2k'], ['Retrained', '2 h ago']]} />
            <svg viewBox="0 0 400 170" className="h-auto w-full" role="img" aria-label="Sales so far rising, with the forecast continuing upward inside its likely range">
                {[30, 70, 110, 150].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#E2E8F0" />)}
                <path d="M230,82 C270,62 320,45 400,14 L400,70 C320,86 270,88 230,82 Z" fill="#2563EB" fillOpacity="0.14" />
                <path d="M0,140 C35,128 55,146 90,122 C125,98 150,118 180,100 C200,88 214,92 230,82" fill="none" stroke="#0F172A" strokeWidth="3" />
                <path d="M230,82 C270,66 320,66 400,40" fill="none" stroke="#2563EB" strokeWidth="3" strokeDasharray="7 5" />
                <line x1="230" y1="10" x2="230" y2="160" stroke="#0F172A" strokeOpacity="0.3" strokeDasharray="3 4" />
                <text x="222" y="166" textAnchor="end" fontSize="11" fill="#475569">Sold</text>
                <text x="238" y="166" fontSize="11" fill="#2563EB">Forecast</text>
            </svg>
        </Screen>
    );
}

function Deviation() {
    const alerts = [
        ['Running shoe, West', '+38%', 'City marathon announced', 5],
        ['Sandal, South', '−12%', 'Early rain', 3],
        ['School shoe, North', '+6%', 'Within normal range', 1],
    ] as const;
    return (
        <Screen title="Demand against forecast">
            <ul className="flex flex-col gap-2">
                {alerts.map(([item, change, cause, level]) => (
                    <li key={item} className="rounded-lg border border-slate-200 p-3">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-[14px] font-bold">{item}</p>
                            <p className="text-[16px] font-extrabold tabular-nums">{change}</p>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-3">
                            <p className="text-[12px] text-slate-600">{cause}</p>
                            <span role="img" aria-label={`Severity ${level} of 5`} className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <span key={n} className={`h-2 w-4 rounded-sm ${n > level ? 'bg-slate-200' : level >= 4 ? 'bg-orange-500' : 'bg-sky-500'}`} />
                                ))}
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </Screen>
    );
}

function MarketSignal() {
    return (
        <Screen title="Signals that move demand">
            <Table
                columns={['Signal', 'What happened', 'Likely effect']}
                rows={[
                    ['Events', 'City marathon in 21 days', 'Running shoes +22%'],
                    ['Weather', 'Heavy rain next week', 'Rain boots +14%'],
                    ['Social', 'White sneakers trending', 'Sneakers +6%'],
                    ['Prices', 'Raw rubber up', 'Watch sole cost'],
                ]}
            />
            <Suggestion>Sent to the Forecast and Deviation agents.</Suggestion>
        </Screen>
    );
}

function Competitor() {
    return (
        <Screen title="Running shoe, price and stock">
            <Table
                columns={['Seller', 'Price', 'Stock']}
                rows={[
                    ['Your store', '$74', 'In stock'],
                    ['Competitor A', '$69', 'In stock'],
                    ['Competitor B', '$79', 'Out of stock'],
                    ['Competitor C', '$72', 'Low'],
                ]}
            />
            <Suggestion>Hold the price. Competitor B has run out.</Suggestion>
        </Screen>
    );
}

function Pricing() {
    const points = [['$69', 100, '$98k'], ['$72', 92, '$104k'], ['$74', 86, '$109k'], ['$79', 66, '$101k']] as const;
    return (
        <Screen title="Units and margin at each price">
            <ul className="flex flex-col gap-2.5">
                {points.map(([price, units, margin]) => (
                    <li key={price} className="grid grid-cols-[3rem_1fr_3.5rem] items-center gap-3 text-[13px] tabular-nums">
                        <span className="font-bold">{price}</span>
                        <span className="h-5 rounded bg-slate-100">
                            <span className={`block h-full rounded ${price === '$74' ? 'bg-orange-500' : 'bg-blue-600'}`} style={{ width: `${units}%` }} />
                        </span>
                        <span className="text-right text-slate-600">{margin}</span>
                    </li>
                ))}
            </ul>
            <p className="text-[11px] text-slate-600">Bar: expected units. Right: expected margin.</p>
            <Suggestion>Set $74. It earns the most margin.</Suggestion>
        </Screen>
    );
}

function Promotion() {
    const weeks = [['Wk 1', 42, 42], ['Wk 2', 44, 66], ['Wk 3', 46, 88], ['Wk 4', 45, 70], ['Wk 5', 44, 38]] as const;
    return (
        <Screen title="Buy 2, save 15%">
            <Tiles items={[['Net lift', '+18%'], ['Taken from other items', '4%'], ['Return on spend', '2.3×']]} />
            <div role="img" aria-label="Weekly sales with the offer against sales without it: higher during the offer, slightly lower the week after" className="flex h-32 items-end gap-4 border-b-2 border-[#0F172A]">
                {weeks.map(([week, base, promo]) => (
                    <span key={week} className="flex h-full flex-1 items-end gap-1">
                        <span className="flex-1 rounded-t-sm bg-slate-300" style={{ height: `${base}%` }} />
                        <span className="flex-1 rounded-t-sm bg-blue-600" style={{ height: `${promo}%` }} />
                    </span>
                ))}
            </div>
            <p className="flex gap-4 text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-slate-300" />Without the offer</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-blue-600" />With the offer</span>
            </p>
        </Screen>
    );
}

function Scenario() {
    const cases = [['P10', 'Good case', 6, '1 day short'], ['P50', 'Most likely', 34, '6 days short'], ['P90', 'Bad case', 72, '13 days short']] as const;
    return (
        <Screen title="What if the supplier is 2 weeks late?">
            <ul className="flex flex-col gap-3">
                {cases.map(([p, label, width, result]) => (
                    <li key={p}>
                        <p className="flex justify-between gap-3 text-[13px]">
                            <span><b className="font-extrabold">{p}</b> <span className="text-slate-600">{label}</span></span>
                            <span className="tabular-nums">{result}</span>
                        </p>
                        <span className="mt-1.5 block h-3 rounded bg-slate-100">
                            <span className={`block h-full rounded ${p === 'P90' ? 'bg-orange-500' : 'bg-blue-600'}`} style={{ width: `${width}%` }} />
                        </span>
                    </li>
                ))}
            </ul>
            <Suggestion>Move 600 pairs from the North warehouse to cover the gap.</Suggestion>
        </Screen>
    );
}

function Executive() {
    return (
        <Screen title="Weekly summary">
            <Tiles items={[['Revenue at risk', '$2.4M'], ['Fill rate', '96.3%'], ['Decisions due', '7']]} />
            <ul className="flex flex-col text-[13px] leading-relaxed">
                {[
                    'Running shoes in the West may sell out before the marathon.',
                    'Rain boot stock covers next week.',
                    'Working capital is at $8.1M, down on last week.',
                ].map((text) => <li key={text} className="border-b border-slate-200 py-2.5 last:border-0">{text}</li>)}
            </ul>
            <Suggestion>One order needs your approval.</Suggestion>
        </Screen>
    );
}

function ErpAction() {
    const checks = [
        [true, 'Within the monthly budget'],
        [true, 'Supplier can deliver in 12 days'],
        [false, 'Above the auto-order limit, so it asks first'],
    ] as const;
    return (
        <Screen title="Purchase order, draft">
            <Tiles items={[['Item', 'Running shoe'], ['Pairs', '1,200'], ['Supplier', 'A']]} />
            <ul className="flex flex-col gap-2 text-[13px]">
                {checks.map(([ok, text]) => (
                    <li key={text} className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5">
                        {ok
                            ? <Check size={16} aria-label="Passed" className="shrink-0 text-blue-600" />
                            : <TriangleAlert size={16} aria-label="Needs approval" className="shrink-0 text-orange-600" />}
                        {text}
                    </li>
                ))}
            </ul>
            <Suggestion>Every step and its reason is kept in the audit log.</Suggestion>
        </Screen>
    );
}

// Keyed by the name in `agents`.
const screens: Record<string, () => ReactNode> = {
    'Forecast Agent': Forecast,
    'Deviation Agent': Deviation,
    'Market Signal Agent': MarketSignal,
    'Competitor Agent': Competitor,
    'Pricing Agent': Pricing,
    'Promotion Agent': Promotion,
    'Scenario Agent': Scenario,
    'Executive Insight Agent': Executive,
    'ERP Action Agent': ErpAction,
};

export default function AgentScreen({ agent }: { agent: string }) {
    const Body = screens[agent];
    return <Body />;
}
