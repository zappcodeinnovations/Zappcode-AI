import { Section } from './ui';
import { h2, headline } from './styles';

const metrics = [
    ['40%', 'Lower inventory costs', 'Optimised stock levels free up working capital that was sitting idle in warehouses.'],
    ['3.2×', 'Return in year one', 'Enterprises recover their full investment within the first 12 months of going live.'],
    ['35%', 'More accurate forecasts', 'Fewer emergency reorders, fewer markdowns and more confident production planning.'],
    ['65%', 'Fewer stockouts', 'Customers find what they’re looking for, protecting revenue and brand trust.'],
];

const comparison = [
    ['Speed', 'Takes days to weeks', 'Instant decisions'],
    ['Data', 'Scattered and manual', 'All connected automatically'],
    ['Forecasting', 'Fixed, doesn’t learn', 'Improves every single day'],
    ['Action', 'You figure it out', 'AI suggests the next step'],
];

export function Results() {
    return (
        <Section tone="paper" id="roi">
            <h2 className={`${h2} max-w-[18ch]`}>Real results businesses are already seeing</h2>
            <ul className="mt-12 grid gap-px border border-[#0B1030]/15 bg-[#0B1030]/15 md:grid-cols-2">
                {metrics.map(([value, title, desc]) => (
                    <li key={title} className="bg-[#F4F5FA] p-8 md:p-12">
                        <p className={`${headline} text-[clamp(4.5rem,10vw,8.5rem)] leading-none`}>{value}</p>
                        <h3 className="mt-6 text-xl font-semibold">{title}</h3>
                        <p className="mt-2 max-w-md text-pretty leading-relaxed text-slate-600">{desc}</p>
                    </li>
                ))}
            </ul>
            <p className="mt-6 text-[14px] text-slate-600">
                Outcomes measured across live enterprise deployments in FMCG, retail, pharma and manufacturing.
            </p>
        </Section>
    );
}

export function Comparison() {
    return (
        <Section tone="night" id="why-zappcode">
            <h2 className={`${h2} max-w-[20ch]`}>More than a dashboard. A team that takes action.</h2>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
                Most tools just show you numbers. Zappcode tells you what to do next, and does it for you.
            </p>
            <table className="mt-14 w-full border-collapse text-left">
                <thead>
                    <tr className="text-[14px] text-slate-400">
                        <td />
                        <th scope="col" className="pb-4 pr-4 font-medium">Traditional tools</th>
                        <th scope="col" className="pb-4 font-medium text-cyan-300">Zappcode AI</th>
                    </tr>
                </thead>
                <tbody>
                    {comparison.map(([label, before, after]) => (
                        <tr key={label} className="border-t border-white/15 align-top">
                            <th scope="row" className="py-6 pr-4 text-[14px] font-medium text-slate-400 md:w-1/4 md:text-[16px]">{label}</th>
                            <td className="py-6 pr-4 text-slate-400 md:text-xl">{before}</td>
                            <td className={`${headline} py-6 text-lg md:text-3xl`}>{after}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Section>
    );
}
