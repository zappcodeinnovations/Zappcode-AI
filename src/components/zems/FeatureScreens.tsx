import { useState } from 'react';
import type { ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PointViewData } from './featureViews';

// Small pictures of the ZEMS web app, shown beside the feature list. The people, clients and
// numbers in them are all made up.

function Window({ crumb, title, action, children }: { crumb: string; title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <div role="group" aria-label={`Example screen: ${title}`} className="flex min-w-0 flex-col overflow-hidden rounded-xl border-2 border-slate-200 bg-slate-50 text-slate-800">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-1.5 text-[10.5px] text-slate-500">
                <span className="truncate">{crumb}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                    {action}
                    <span className="rounded-md border border-slate-200 px-1.5 py-px font-semibold text-slate-500">Example</span>
                </span>
            </div>
            <div className="flex-1 space-y-2 p-2.5">
                <h4 className="border-l-4 border-blue-600 pl-2 text-[14px] font-bold leading-tight text-slate-900">{title}</h4>
                {children}
            </div>
        </div>
    );
}

const chip = 'inline-block rounded-md px-1.5 py-px text-[9.5px] font-bold leading-tight';

/* ---------- one point of a feature ---------- */

const good = ['Approved', 'Paid', 'On time', 'On track', 'Done', 'Sent', 'Inside', 'Within limit', 'Ready', 'Resolved', 'Joined', 'Issued', 'Complete', 'Submitted', 'On'];
const waiting = ['Pending', 'In review', 'In progress', 'Late', 'Running', 'Moved', 'Scheduled', 'Open', 'On hold'];
const bad = ['Rejected', 'Blocked', 'Over limit', 'Sent back'];
const quiet = ['Closed', 'Off', 'Draft', 'Not yet'];
const cellTone = (cell: string) => (good.includes(cell) ? 'bg-blue-50 text-blue-700' : waiting.includes(cell) ? 'bg-amber-50 text-amber-800' : bad.includes(cell) ? 'bg-red-50 text-red-700' : quiet.includes(cell) ? 'bg-slate-100 text-slate-600' : null);

export function PointScreen({ crumb, title, view, onBack }: { crumb: string; title: string; view: PointViewData; onBack: () => void }) {
    return (
        <Window
            crumb={crumb}
            title={title}
            action={(
                <button type="button" onClick={onBack} className="flex cursor-pointer items-center gap-0.5 rounded-md border border-blue-600 bg-white px-1.5 py-px font-bold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600">
                    <ChevronLeft size={11} aria-hidden="true" /> Full screen
                </button>
            )}
        >
            <div className="grid grid-cols-3 gap-2">
                {view.tiles.map(([label, value]) => (
                    <p key={label} className="rounded-lg border border-slate-200 border-t-4 border-t-blue-600 bg-white px-2.5 py-1.5">
                        <span className="block text-[9.5px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
                        <span className="block text-[17px] font-bold leading-tight tabular-nums text-slate-900">{value}</span>
                    </p>
                ))}
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[11px] xl:text-[11.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{view.columns.map((h) => <th key={h} className="px-1.5 py-1.5 font-bold xl:px-2.5">{h}</th>)}</tr></thead>
                    <tbody>
                        {view.rows.map((row) => (
                            <tr key={row.join('|')} className="border-t border-slate-100">
                                {row.map((cell, i) => {
                                    const tone = cellTone(cell);
                                    return (
                                        <td key={view.columns[i]} className={`px-1.5 py-1.5 xl:px-2.5 ${i === 0 ? 'font-semibold' : 'text-slate-600'}`}>
                                            {tone ? <span className={`${chip} ${tone}`}>{cell}</span> : cell}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}

/* ---------- attendance ---------- */

type Mark = 'P' | 'A' | 'H' | 'L' | 'S' | 'W';
const marks: Record<Mark, { name: string; cell: string; dot: string }> = {
    P: { name: 'Present', cell: 'border-blue-200 bg-blue-50 text-blue-800', dot: '#2563EB' },
    A: { name: 'Absent', cell: 'border-red-200 bg-red-50 text-red-700', dot: '#DC2626' },
    H: { name: 'Half day', cell: 'border-amber-200 bg-amber-50 text-amber-800', dot: '#D97706' },
    L: { name: 'Late', cell: 'border-orange-200 bg-orange-50 text-orange-700', dot: '#EA580C' },
    S: { name: 'Sandwich', cell: 'border-violet-200 bg-violet-50 text-violet-700', dot: '#7C3AED' },
    W: { name: 'Weekend', cell: 'border-slate-200 bg-slate-100 text-slate-500', dot: '#94A3B8' },
};
const absent = [7, 9, 24];
const halfDays = [18];
const lateDays = [5, 13, 26];
// November 2026 starts on a Sunday
const november: { day: number; mark: Mark }[] = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const mark: Mark = absent.includes(day) ? 'A' : halfDays.includes(day) ? 'H' : lateDays.includes(day) ? 'L' : day === 8 ? 'S' : (day - 1) % 7 === 0 ? 'W' : 'P';
    return { day, mark };
});

export function AttendanceScreen() {
    const count = (m: Mark) => november.filter((d) => d.mark === m).length;
    const worked = count('P') + count('L') + count('H') * 0.5;
    const rate = Math.round((worked / (count('P') + count('L') + count('H') + count('A'))) * 100);
    const tiles: [string, number, Mark | null][] = [['Present', count('P') + count('L'), 'P'], ['Absent', count('A'), 'A'], ['Half day', count('H'), 'H'], ['Late', count('L'), 'L'], ['Sandwich', count('S'), 'S'], ['Total days', 30, null]];
    const circle = 2 * Math.PI * 30;

    return (
        <Window crumb="ZEMS › Attendance Report" title="Attendance Report">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                <span className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white" aria-hidden="true">AS</span>
                    <span>
                        <span className="block text-[12px] font-bold leading-tight">Asha S.</span>
                        <span className="block text-[10px] text-slate-500">01 Nov – 30 Nov 2026</span>
                    </span>
                </span>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">Current month</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {tiles.map(([label, value, mark]) => (
                    <p key={label} className={`rounded-lg border px-2 py-1 ${mark ? marks[mark].cell : 'border-slate-200 bg-white text-slate-800'}`}>
                        <span className="block text-[14px] font-bold leading-none tabular-nums">{value}</span>
                        <span className="mt-0.5 block text-[9.5px] font-semibold">{label}</span>
                    </p>
                ))}
            </div>

            <div className="grid gap-2.5 md:grid-cols-[1.7fr_1fr]">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="mb-1.5 text-[11px] font-bold">Attendance, November 2026</p>
                    <div className="grid grid-cols-7 gap-0.5 text-center">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="text-[9px] font-semibold text-slate-400">{d}</span>)}
                        {november.map(({ day, mark }) => (
                            <span key={day} title={marks[mark].name} className={`rounded-md border py-px text-[10px] font-bold leading-tight ${marks[mark].cell}`}>{day}</span>
                        ))}
                    </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="mb-1.5 text-[11px] font-bold">Overview</p>
                    <div className="relative mx-auto h-[64px] w-[64px]">
                        <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-hidden="true">
                            <circle cx="38" cy="38" r="30" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                            <circle cx="38" cy="38" r="30" fill="none" stroke="#2563EB" strokeWidth="8" strokeDasharray={`${(rate / 100) * circle} ${circle}`} />
                        </svg>
                        <span className="absolute inset-0 flex flex-col items-center justify-center text-[13px] font-bold leading-none">{rate}%<span className="mt-0.5 text-[7.5px] font-semibold text-slate-500">Attendance</span></span>
                    </div>
                    <ul className="mt-1.5 space-y-px text-[10px]">
                        {(['P', 'A', 'H', 'L', 'S', 'W'] as Mark[]).map((m) => (
                            <li key={m} className="flex items-center justify-between gap-2 text-slate-600">
                                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: marks[m].dot }} />{marks[m].name}</span>
                                <span className="font-bold tabular-nums text-slate-800">{count(m)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Window>
    );
}

/* ---------- leave ---------- */

const people = [
    { name: 'Asha S.', dept: 'Design', allotted: 33, taken: 3 },
    { name: 'Kabir R.', dept: 'Testing', allotted: 33, taken: 1.5 },
    { name: 'Meera N.', dept: 'Marketing', allotted: 33, taken: 9 },
    { name: 'Dev P.', dept: 'Development', allotted: 26, taken: 2 },
    { name: 'Isha T.', dept: 'Support', allotted: 33, taken: 0 },
    { name: 'Rohan V.', dept: 'Development', allotted: 33, taken: 19 },
];
const requests = [
    { id: 1, name: 'Kabir R.', type: 'Sick leave', dates: '7 Dec', days: 1, status: 'Pending' },
    { id: 2, name: 'Meera N.', type: 'Casual leave', dates: '3 Dec', days: 1, status: 'Approved' },
    { id: 3, name: 'Rohan V.', type: 'Unpaid leave', dates: '11 – 17 Dec', days: 7, status: 'Approved' },
    { id: 4, name: 'Asha S.', type: 'Birthday leave', dates: '12 Dec', days: 1, status: 'Approved' },
    { id: 5, name: 'Dev P.', type: 'Sick leave', dates: '7 Dec', days: 1, status: 'Approved' },
];
const onLeave: Record<number, string[]> = { 1: ['Isha · Birthday'], 3: ['Meera · Casual', 'Dev · Sick'], 7: ['Kabir · Sick', 'Dev · Sick'], 11: ['Rohan · Unpaid'], 12: ['Asha · Birthday'] };
const leaveTabs = ['Leave Tracking', 'Leave Requests', 'Leave Calendar'];

export function LeaveScreen() {
    const [tab, setTab] = useState(0);
    const [decided, setDecided] = useState<Record<number, string>>({});
    const status = (id: number, was: string) => decided[id] ?? was;

    // December 2026 starts on a Tuesday
    const cells = Array.from({ length: 35 }, (_, i) => {
        const day = i - 1;
        return day >= 1 && day <= 31 ? day : null;
    });

    return (
        <Window crumb="Dashboard › Leave Management › Manage Leave" title="Manage Leave">
            <div role="tablist" aria-label="Leave screens" className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
                {leaveTabs.map((name, i) => (
                    <button
                        key={name}
                        type="button"
                        role="tab"
                        aria-selected={tab === i}
                        onClick={() => setTab(i)}
                        className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${tab === i ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <div role="tabpanel" className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                {tab === 0 && (
                    <table className="w-full text-left text-[10.5px]">
                        <thead className="bg-slate-100 text-slate-600"><tr>{['Employee', 'Department', 'Allotted', 'Taken', 'Remaining'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                        <tbody>
                            {people.map((p) => (
                                <tr key={p.name} className="border-t border-slate-100">
                                    <td className="px-2 py-1 font-semibold">{p.name}</td>
                                    <td className="px-2 py-1 text-slate-600">{p.dept}</td>
                                    <td className="px-2 py-1 tabular-nums">{p.allotted}.0 days</td>
                                    <td className="px-2 py-1 font-semibold tabular-nums text-red-600">{p.taken} days</td>
                                    <td className="px-2 py-1 font-semibold tabular-nums text-blue-700">{p.allotted - p.taken} days</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {tab === 1 && (
                    <table className="w-full text-left text-[10.5px]">
                        <thead className="bg-slate-100 text-slate-600"><tr>{['Employee', 'Type', 'Dates', 'Days', 'Status'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                        <tbody>
                            {requests.map((r) => {
                                const now = status(r.id, r.status);
                                return (
                                    <tr key={r.id} className="border-t border-slate-100">
                                        <td className="px-2 py-1 font-semibold">{r.name}</td>
                                        <td className="px-2 py-1 text-slate-600">{r.type}</td>
                                        <td className="px-2 py-1 text-slate-600">{r.dates}</td>
                                        <td className="px-2 py-1 tabular-nums">{r.days}.0</td>
                                        <td className="px-2 py-0.5">
                                            {now === 'Pending' ? (
                                                <span className="flex gap-1">
                                                    <button type="button" onClick={() => setDecided((d) => ({ ...d, [r.id]: 'Approved' }))} className="flex cursor-pointer items-center gap-0.5 rounded-md bg-blue-600 px-1.5 py-0.5 text-[9.5px] font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"><Check size={10} aria-hidden="true" />Approve</button>
                                                    <button type="button" onClick={() => setDecided((d) => ({ ...d, [r.id]: 'Rejected' }))} className="cursor-pointer rounded-md border border-slate-300 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600">Reject</button>
                                                </span>
                                            ) : (
                                                <span className={`${chip} ${now === 'Approved' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>{now}</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
                {tab === 2 && (
                    <div className="p-2">
                        <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
                            <span className="flex items-center gap-1 text-slate-400"><ChevronLeft size={14} aria-hidden="true" /><ChevronRight size={14} aria-hidden="true" /></span>
                            December 2026
                            <span className="rounded-md border border-slate-200 px-1.5 text-[9.5px] text-slate-500">month</span>
                        </div>
                        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 text-[9px]">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d} className="bg-slate-50 py-0.5 text-center font-bold text-slate-500">{d}</span>)}
                            {cells.map((day, i) => (
                                <span key={i} className={`min-h-[34px] bg-white p-0.5 ${day === null ? 'bg-slate-50' : ''}`}>
                                    {day !== null && <span className="block text-right text-[9px] text-slate-500">{day}</span>}
                                    {day !== null && onLeave[day]?.map((l) => <span key={l} className="mb-px block truncate rounded-sm bg-blue-600 px-0.5 text-[8px] font-semibold leading-tight text-white">{l}</span>)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Window>
    );
}

/* ---------- Z-Tickets ---------- */

type Ticket = { id: string; client: string; title: string; kind: string; priority: string; status: string; dev: string };
const tickets: Ticket[] = [
    { id: 'ZT-0108', client: 'Client A', title: 'Report totals do not match', kind: 'Bug', priority: 'High', status: 'Resolved', dev: 'Kabir R.' },
    { id: 'ZT-0107', client: 'Client B', title: 'Export is slow on big files', kind: 'Feature request', priority: 'Medium', status: 'In progress', dev: 'Dev P.' },
    { id: 'ZT-0106', client: 'Client B', title: 'Data is not saved offline', kind: 'Bug', priority: 'High', status: 'Closed', dev: 'Kabir R.' },
    { id: 'ZT-0105', client: 'Client C', title: 'Video call drops suddenly', kind: 'Bug', priority: 'Urgent', status: 'In review', dev: 'Rohan V.' },
    { id: 'ZT-0104', client: 'Client B', title: 'Add bulk upload for contacts', kind: 'Feature request', priority: 'Medium', status: 'Open', dev: 'Dev P.' },
    { id: 'ZT-0103', client: 'Client A', title: 'Wrong date on the invoice', kind: 'Bug', priority: 'Medium', status: 'Closed', dev: 'Asha S.' },
    { id: 'ZT-0102', client: 'Client C', title: 'Login screen gets stuck', kind: 'Bug', priority: 'Urgent', status: 'In review', dev: 'Rohan V.' },
    { id: 'ZT-0101', client: 'Client A', title: 'Dark mode for the app', kind: 'Feature request', priority: 'Medium', status: 'Resolved', dev: 'Kabir R.' },
];
const priorityTone: Record<string, string> = { Urgent: 'bg-red-50 text-red-700', High: 'bg-amber-50 text-amber-800', Medium: 'bg-sky-50 text-sky-700' };
const statusTone: Record<string, string> = { Open: 'bg-amber-50 text-amber-800', 'In review': 'bg-sky-50 text-sky-700', 'In progress': 'bg-blue-50 text-blue-700', Resolved: 'bg-blue-50 text-blue-700', Closed: 'bg-slate-100 text-slate-600' };
const filters = ['All', 'Open', 'In review', 'In progress', 'Resolved', 'Closed'];

export function TicketsScreen() {
    const [filter, setFilter] = useState('All');
    const shown = tickets.filter((t) => filter === 'All' || t.status === filter);

    return (
        <Window crumb="Dashboard › Z-Tickets Support Hub" title="Z-Tickets Support & Bug Hub">
            <div role="group" aria-label="Filter tickets by status" className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {filters.map((name) => {
                    const total = name === 'All' ? tickets.length : tickets.filter((t) => t.status === name).length;
                    const on = filter === name;
                    return (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setFilter(name)}
                            className={`cursor-pointer rounded-lg border-2 px-2 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${on ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                        >
                            <span className="block text-[9px] font-bold uppercase tracking-wide text-slate-500">{name === 'All' ? 'Total' : name}</span>
                            <span className={`block text-[15px] font-bold leading-tight tabular-nums ${on ? 'text-blue-700' : 'text-slate-800'}`}>{total}</span>
                        </button>
                    );
                })}
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[10.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{['Ticket', 'Title', 'Priority', 'Status', 'Developer'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                        {shown.slice(0, 5).map((t) => (
                            <tr key={t.id} className="border-t border-slate-100">
                                <td className="px-2 py-1 font-bold text-blue-700">{t.id}</td>
                                <td className="max-w-[150px] px-2 py-1">
                                    <span className="block truncate font-semibold">{t.title}</span>
                                    <span className="text-[9px] text-slate-500">{t.client} · {t.kind}</span>
                                </td>
                                <td className="px-2 py-1"><span className={`${chip} ${priorityTone[t.priority]}`}>{t.priority}</span></td>
                                <td className="px-2 py-1"><span className={`${chip} ${statusTone[t.status]}`}>{t.status}</span></td>
                                <td className="px-2 py-1 text-slate-700">{t.dev}</td>
                            </tr>
                        ))}
                        {shown.length === 0 && <tr><td colSpan={5} className="px-2 py-6 text-center text-slate-500">No tickets with this status.</td></tr>}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}

/* ---------- daily task sheet ---------- */

type Sheet = { who: string; role: string; dept: string; tasks: number; status: string };
const sheets: Sheet[] = [
    { who: 'Asha S.', role: 'Designer', dept: 'Design', tasks: 6, status: 'Approved' },
    { who: 'Kabir R.', role: 'Tester', dept: 'Testing', tasks: 9, status: 'Pending' },
    { who: 'Meera N.', role: 'Marketer', dept: 'Marketing', tasks: 4, status: 'Approved' },
    { who: 'Dev P.', role: 'Developer', dept: 'Development', tasks: 7, status: 'Draft' },
    { who: 'Isha T.', role: 'Support lead', dept: 'Support', tasks: 3, status: 'Rejected' },
    { who: 'Rohan V.', role: 'Developer', dept: 'Development', tasks: 5, status: 'Pending' },
    { who: 'Neel K.', role: 'Editor', dept: 'Video', tasks: 5, status: 'Approved' },
    { who: 'Tara M.', role: 'Intern', dept: 'Testing', tasks: 2, status: 'Draft' },
];
const sheetTone: Record<string, string> = { Approved: 'bg-blue-50 text-blue-700', Pending: 'bg-amber-50 text-amber-800', Rejected: 'bg-red-50 text-red-700', Draft: 'bg-slate-100 text-slate-600' };
const sheetFilters = ['All', 'Approved', 'Pending', 'Rejected', 'Draft'];

function FilterTiles({ names, count, value, onPick, label }: { names: string[]; count: (n: string) => number; value: string; onPick: (n: string) => void; label: string }) {
    return (
        <div role="group" aria-label={label} className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
            {names.map((name) => {
                const on = value === name;
                return (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onPick(name)}
                        className={`cursor-pointer rounded-lg border-2 px-2 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${on ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                    >
                        <span className="block text-[9px] font-bold uppercase tracking-wide text-slate-500">{name === 'All' ? 'Total' : name}</span>
                        <span className={`block text-[15px] font-bold leading-tight tabular-nums ${on ? 'text-blue-700' : 'text-slate-800'}`}>{count(name)}</span>
                    </button>
                );
            })}
        </div>
    );
}

export function TaskSheetScreen() {
    const [filter, setFilter] = useState('All');
    const shown = sheets.filter((x) => filter === 'All' || x.status === filter);

    return (
        <Window crumb="Dashboard › Daily Task Sheet Review" title="Daily Task Sheet Review">
            <p className="-mt-1 text-[10.5px] text-slate-500">Saturday, 12 December 2026</p>
            <FilterTiles label="Filter sheets by status" names={sheetFilters} value={filter} onPick={setFilter} count={(n) => (n === 'All' ? sheets.length : sheets.filter((x) => x.status === n).length)} />
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[10.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{['Employee', 'Department', 'Tasks', 'Status', ''].map((h, i) => <th key={i} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                        {shown.slice(0, 5).map((x) => (
                            <tr key={x.who} className="border-t border-slate-100">
                                <td className="px-2 py-1"><span className="block font-semibold">{x.who}</span><span className="text-[9px] text-slate-500">{x.role}</span></td>
                                <td className="px-2 py-1 text-slate-600">{x.dept}</td>
                                <td className="px-2 py-1 tabular-nums">{x.tasks}</td>
                                <td className="px-2 py-1"><span className={`${chip} ${sheetTone[x.status]}`}>{x.status}</span></td>
                                <td className="px-2 py-1 text-right"><span className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[9.5px] font-bold text-blue-700">View</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}

/* ---------- expenses ---------- */

type Claim = { id: number; who: string; type: string; note: string; amount: number; date: string; status: string };
const claims: Claim[] = [
    { id: 1, who: 'Kabir R.', type: 'Travel', note: 'Client visit, 11 km by bike', amount: 480, date: '10 Dec', status: 'Pending' },
    { id: 2, who: 'Asha S.', type: 'Meals', note: 'Team lunch with client', amount: 1250, date: '9 Dec', status: 'Pending' },
    { id: 3, who: 'Dev P.', type: 'Internet', note: 'Monthly broadband', amount: 799, date: '5 Dec', status: 'Approved' },
    { id: 4, who: 'Meera N.', type: 'Stay', note: 'Two nights, event trip', amount: 3600, date: '28 Nov', status: 'Paid' },
    { id: 5, who: 'Rohan V.', type: 'Office', note: 'Printer cartridges', amount: 640, date: '24 Nov', status: 'Pending' },
];
const claimTone: Record<string, string> = { Pending: 'bg-amber-50 text-amber-800', Approved: 'bg-blue-50 text-blue-700', Paid: 'bg-sky-50 text-sky-700', Rejected: 'bg-red-50 text-red-700' };

export function ExpensesScreen() {
    const [decided, setDecided] = useState<Record<number, string>>({});
    const now = (c: Claim) => decided[c.id] ?? c.status;
    const total = claims.reduce((sum, c) => sum + c.amount, 0);
    const waiting = claims.filter((c) => now(c) === 'Pending').length;

    return (
        <Window crumb="Dashboard › Expense › Expense List" title="Employee Expenses">
            <div className="grid grid-cols-3 gap-1.5">
                {[['Total entries', String(claims.length)], ['Total amount', `₹${total.toLocaleString('en-IN')}`], ['Waiting for review', waiting > 0 ? String(waiting) : 'All done']].map(([label, value]) => (
                    <p key={label} className="rounded-lg border border-slate-200 border-t-4 border-t-blue-600 bg-white px-2 py-1">
                        <span className="block text-[9px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
                        <span className="block text-[15px] font-bold leading-tight tabular-nums text-slate-900">{value}</span>
                    </p>
                ))}
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[10.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{['Employee', 'Details', 'Amount', 'Date', 'Status'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                        {claims.map((c) => {
                            const st = now(c);
                            return (
                                <tr key={c.id} className="border-t border-slate-100">
                                    <td className="px-2 py-1 font-semibold">{c.who}</td>
                                    <td className="max-w-[140px] px-2 py-1"><span className="block truncate font-semibold">{c.type}</span><span className="block truncate text-[9px] text-slate-500">{c.note}</span></td>
                                    <td className="px-2 py-1 font-semibold tabular-nums">₹{c.amount.toLocaleString('en-IN')}</td>
                                    <td className="px-2 py-1 text-slate-600">{c.date}</td>
                                    <td className="px-2 py-0.5">
                                        {st === 'Pending' ? (
                                            <button type="button" onClick={() => setDecided((d) => ({ ...d, [c.id]: 'Approved' }))} className="flex cursor-pointer items-center gap-0.5 rounded-md border border-blue-600 px-1.5 py-0.5 text-[9.5px] font-bold text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"><Check size={10} aria-hidden="true" />Approve</button>
                                        ) : (
                                            <span className={`${chip} ${claimTone[st]}`}>{st}</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}

/* ---------- projects ---------- */

type Project = { name: string; dept: string; lead: string; done: number; status: string };
const projects: Project[] = [
    { name: 'Website revamp', dept: 'Design', lead: 'Asha S.', done: 72, status: 'Active' },
    { name: 'Mobile app v2', dept: 'Development', lead: 'Dev P.', done: 45, status: 'Active' },
    { name: 'Client portal', dept: 'Development', lead: 'Rohan V.', done: 15, status: 'Planning' },
    { name: 'Brand campaign', dept: 'Marketing', lead: 'Meera N.', done: 60, status: 'On hold' },
    { name: 'Support desk setup', dept: 'Support', lead: 'Isha T.', done: 100, status: 'Completed' },
    { name: 'Test automation', dept: 'Testing', lead: 'Kabir R.', done: 30, status: 'Active' },
];
const projectTone: Record<string, string> = { Active: 'bg-blue-50 text-blue-700', Planning: 'bg-sky-50 text-sky-700', 'On hold': 'bg-amber-50 text-amber-800', Completed: 'bg-slate-100 text-slate-600' };
const projectFilters = ['All', 'Active', 'Planning', 'On hold', 'Completed'];

export function ProjectsScreen() {
    const [filter, setFilter] = useState('All');
    const shown = projects.filter((p) => filter === 'All' || p.status === filter);

    return (
        <Window crumb="Dashboard › Project Master › Projects" title="Project Master">
            <FilterTiles label="Filter projects by status" names={projectFilters} value={filter} onPick={setFilter} count={(n) => (n === 'All' ? projects.length : projects.filter((p) => p.status === n).length)} />
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[10.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{['Project', 'Reporting manager', 'Progress', 'Status'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                        {shown.slice(0, 5).map((p) => (
                            <tr key={p.name} className="border-t border-slate-100">
                                <td className="px-2 py-1"><span className="block font-semibold text-blue-700">{p.name}</span><span className="text-[9px] text-slate-500">{p.dept}</span></td>
                                <td className="px-2 py-1 text-slate-700">{p.lead}</td>
                                <td className="px-2 py-1">
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-blue-600" style={{ width: `${p.done}%` }} /></span>
                                        <span className="tabular-nums text-slate-600">{p.done}%</span>
                                    </span>
                                </td>
                                <td className="px-2 py-1"><span className={`${chip} ${projectTone[p.status]}`}>{p.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}

/* ---------- notifications ---------- */

type Note = { id: number; title: string; body: string; tag: string; ago: string };
const notes: Note[] = [
    { id: 1, title: 'Task delay alert: Meera N.', body: '2 tasks are delayed. The longest is 3 days overdue.', tag: 'Daily Task Sheet', ago: '1 hr ago' },
    { id: 2, title: 'Late attendance marked', body: 'Kabir R. checked in at 10:42 AM.', tag: 'Attendance', ago: '1 hr ago' },
    { id: 3, title: 'New leave request', body: 'Dev P. asked for 1 day of sick leave.', tag: 'Leave', ago: '2 hr ago' },
    { id: 4, title: 'Expense waiting for review', body: 'Asha S. submitted ₹1,250 for meals.', tag: 'Expense', ago: '3 hr ago' },
];

export function NotificationsScreen() {
    const [read, setRead] = useState<number[]>([]);
    const unread = notes.filter((n) => !read.includes(n.id)).length;

    return (
        <Window crumb="Dashboard › Notifications" title="Notifications">
            <div className="flex items-center justify-between gap-2">
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${unread > 0 ? 'bg-red-600 text-white' : 'bg-blue-50 text-blue-700'}`}>{unread > 0 ? `${unread} unread` : 'All caught up'}</span>
                <button type="button" onClick={() => setRead(notes.map((n) => n.id))} className="cursor-pointer rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600">Mark all read</button>
            </div>
            <ul className="space-y-1.5">
                {notes.map((n) => {
                    const isRead = read.includes(n.id);
                    return (
                        <li key={n.id} className={`flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 ${isRead ? '' : 'border-l-4 border-l-blue-600'}`}>
                            <span className="min-w-0">
                                <span className="block truncate text-[11px] font-bold text-slate-900">{n.title}</span>
                                <span className="block truncate text-[10px] text-slate-600">{n.body}</span>
                                <span className="mt-0.5 flex items-center gap-1.5"><span className={`${chip} bg-indigo-50 text-indigo-700`}>{n.tag}</span><span className="text-[9px] text-slate-500">{n.ago}</span></span>
                            </span>
                            {!isRead && <button type="button" onClick={() => setRead((r) => [...r, n.id])} className="shrink-0 cursor-pointer rounded-md border border-slate-300 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600">Mark read</button>}
                        </li>
                    );
                })}
            </ul>
        </Window>
    );
}

/* ---------- HR dashboard ---------- */

const hrTiles: [string, string, string][] = [
    ['Total employees', '24', 'Active team strength'],
    ['Present today', '20', 'Checked in today'],
    ['Late today', '4', 'Clocked in after 9:45 AM'],
    ['Absent today', '1', 'Not marked in today'],
    ['On leave today', '2', 'Approved leaves'],
    ['New joinees', '3', 'Joined this month'],
    ['Open projects', '18', 'Active project list'],
    ['Pending expenses', '5', 'Awaiting approval'],
];
const streaks = [
    { name: 'Neel K.', dept: 'Video', days: 41, streak: 16 },
    { name: 'Tara M.', dept: 'Testing', days: 33, streak: 11 },
    { name: 'Asha S.', dept: 'Design', days: 52, streak: 8 },
];
const lateComers = [
    { name: 'Rohan V.', dept: 'Development', times: ['11 Dec 09:57', '10 Dec 09:54'], count: 8 },
    { name: 'Meera N.', dept: 'Marketing', times: ['12 Dec 10:12', '11 Dec 10:21'], count: 6 },
    { name: 'Kabir R.', dept: 'Testing', times: ['12 Dec 09:51', '10 Dec 10:03'], count: 5 },
];

export function HrDashboardScreen() {
    return (
        <Window crumb="Dashboard › HR Command Dashboard" title="HR Command Dashboard">
            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                <span>Admin view · Updated 12 Dec 2026, 09:30 AM</span>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-px font-bold text-blue-700">Live refresh</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {hrTiles.map(([label, value, note]) => (
                    <p key={label} className="rounded-lg border border-slate-200 bg-white px-2 py-1">
                        <span className="block truncate text-[8.5px] font-bold uppercase tracking-wide text-slate-500">{label}</span>
                        <span className="block text-[16px] font-bold leading-tight tabular-nums text-slate-900">{value}</span>
                        <span className="block truncate text-[8.5px] text-slate-500">{note}</span>
                    </p>
                ))}
            </div>
            <div className="grid gap-2 md:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="mb-1 text-[11px] font-bold">Top 3 continuous attendance</p>
                    <ul className="space-y-1">
                        {streaks.map((s, i) => (
                            <li key={s.name} className="flex items-center gap-2 rounded-md border border-slate-100 px-1.5 py-1">
                                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-slate-900 text-[9px] font-bold text-white">{i + 1}</span>
                                <span className="min-w-0 flex-1"><span className="block truncate text-[10.5px] font-semibold">{s.name}</span><span className="block truncate text-[8.5px] text-slate-500">{s.dept} · {s.days} attendance days</span></span>
                                <span className={`${chip} bg-blue-50 text-blue-700`}>{s.streak} day streak</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                    <p className="mb-1 text-[11px] font-bold">Regular late comers</p>
                    <ul className="space-y-1">
                        {lateComers.map((l) => (
                            <li key={l.name} className="rounded-md border border-slate-100 px-1.5 py-1">
                                <span className="flex items-center justify-between gap-2"><span className="truncate text-[10.5px] font-semibold">{l.name} <span className="text-[8.5px] font-normal text-slate-500">· {l.dept}</span></span><span className={`${chip} bg-red-50 text-red-700`}>{l.count} late</span></span>
                                <span className="mt-0.5 flex gap-1">{l.times.map((t) => <span key={t} className={`${chip} border border-red-100 bg-red-50 text-red-700`}>{t}</span>)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Window>
    );
}

/* ---------- recruitment ---------- */

type Candidate = { id: number; who: string; role: string; when: string; stage: string };
const candidates: Candidate[] = [
    { id: 1, who: 'Ira J.', role: 'UI designer', when: '14 Dec, 11:00', stage: 'Interview' },
    { id: 2, who: 'Zane M.', role: 'Backend developer', when: '15 Dec, 3:30 PM', stage: 'Interview' },
    { id: 3, who: 'Nia B.', role: 'QA tester', when: 'Offer sent 10 Dec', stage: 'Offer' },
    { id: 4, who: 'Omar L.', role: 'Content writer', when: 'Joined 1 Dec', stage: 'Hired' },
    { id: 5, who: 'Lia D.', role: 'Support executive', when: 'Applied 11 Dec', stage: 'Applied' },
    { id: 6, who: 'Veer A.', role: 'App developer', when: 'Applied 12 Dec', stage: 'Applied' },
];
const stageTone: Record<string, string> = { Applied: 'bg-slate-100 text-slate-600', Interview: 'bg-sky-50 text-sky-700', Offer: 'bg-amber-50 text-amber-800', Hired: 'bg-blue-50 text-blue-700' };
const stageFilters = ['All', 'Applied', 'Interview', 'Offer', 'Hired'];

export function RecruitmentScreen() {
    const [filter, setFilter] = useState('All');
    const [moved, setMoved] = useState<Record<number, string>>({});
    const stage = (c: Candidate) => moved[c.id] ?? c.stage;
    const shown = candidates.filter((c) => filter === 'All' || stage(c) === filter);

    return (
        <Window crumb="Dashboard › Recruitment › Candidates" title="Hiring Pipeline">
            <FilterTiles label="Filter candidates by stage" names={stageFilters} value={filter} onPick={setFilter} count={(n) => (n === 'All' ? candidates.length : candidates.filter((c) => stage(c) === n).length)} />
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-[10.5px]">
                    <thead className="bg-slate-100 text-slate-600"><tr>{['Candidate', 'Role', 'Stage', 'Next step'].map((h) => <th key={h} className="px-2 py-1 font-bold">{h}</th>)}</tr></thead>
                    <tbody>
                        {shown.slice(0, 5).map((c) => {
                            const st = stage(c);
                            return (
                                <tr key={c.id} className="border-t border-slate-100">
                                    <td className="px-2 py-1 font-semibold">{c.who}</td>
                                    <td className="px-2 py-1 text-slate-600">{c.role}</td>
                                    <td className="px-2 py-1"><span className={`${chip} ${stageTone[st]}`}>{st}</span></td>
                                    <td className="px-2 py-0.5">
                                        {st === 'Interview' ? (
                                            <button type="button" onClick={() => setMoved((m) => ({ ...m, [c.id]: 'Offer' }))} className="flex cursor-pointer items-center gap-0.5 rounded-md bg-blue-600 px-1.5 py-0.5 text-[9.5px] font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"><Check size={10} aria-hidden="true" />Send offer</button>
                                        ) : (
                                            <span className="text-slate-500">{c.when}</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Window>
    );
}
