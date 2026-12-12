import { Link } from 'react-router-dom';
import { Section } from './ui';
import { buttons, h2, headline } from './styles';

const steps = [
    ['Adopt', 'We connect Zappcode’s AI agents to your current systems, with no need to replace anything you already use.', 'bg-orange-500'],
    ['Automate', 'The agents start handling forecasting, pricing and planning decisions around the clock.', 'bg-violet-500'],
    ['Evolve', 'The system keeps learning every day, so it gets smarter and more accurate over time.', 'bg-cyan-500'],
];

const products = [
    ['Nelson Hospitals', 'Healthcare AI chatbot', 'A live chatbot handling real patient conversations: answering questions, booking appointments and cutting wait times.', 'Handling real patient queries daily'],
    ['GIXAA', 'AI college prediction engine', 'Reads years of ranking and cutoff data to tell students where they stand before results come out.', 'Used by thousands of students every admission season'],
    ['MIRZA', 'AI prediction and analysis platform', 'Turns messy real-world data into fast, accurate answers. The same core intelligence now powers Zappcode.', 'Trusted for real-time predictions at scale'],
];

const totals = [['10+', 'live AI products'], ['100K+', 'people impacted'], ['99.9%', 'accuracy at scale']];

export function Process() {
    return (
        <Section tone="paper" id="how-it-works">
            <h2 className={h2}>Getting started is simple</h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
                {steps.map(([title, desc, line]) => (
                    <li key={title} className="md:pr-12">
                        <span aria-hidden="true" className={`mb-6 block h-1 ${line}`} />
                        <h3 className={`${headline} mb-3 text-3xl`}>{title}</h3>
                        <p className="text-pretty leading-relaxed text-slate-600">{desc}</p>
                    </li>
                ))}
            </ol>
            <ul className="mt-14 flex flex-col gap-3 border-t border-[#0B1030]/15 pt-6 font-semibold md:flex-row md:justify-between">
                <li>6–8 weeks to go live</li>
                <li>No disruption to your current setup</li>
                <li>Works 24/7</li>
            </ul>
        </Section>
    );
}

export function Proof() {
    return (
        <Section tone="night">
            <h2 className={`${h2} max-w-[20ch]`}>We’ve built AI that’s already live, not just promised</h2>
            <p className="mt-6 max-w-xl text-lg text-slate-300">Before Zappcode, we shipped AI products that real people use every day.</p>

            <ul className="mt-14">
                {products.map(([name, type, desc, status]) => (
                    <li key={name} className="grid gap-4 border-t border-white/15 py-10 lg:grid-cols-2">
                        <div>
                            <h3 translate="no" className={`${headline} text-4xl md:text-5xl`}>{name}</h3>
                            <p className="mt-2 text-cyan-300">{type}</p>
                        </div>
                        <div>
                            <p className="max-w-lg text-pretty text-lg leading-relaxed text-slate-300">{desc}</p>
                            <p className="mt-4 text-[14px] text-slate-400">{status}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <dl className="grid border-t border-white/15 sm:grid-cols-3">
                {totals.map(([value, label]) => (
                    <div key={label} className="flex flex-col pt-8">
                        <dt className="order-2 text-slate-400">{label}</dt>
                        <dd className={`${headline} text-6xl`}>{value}</dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}

export function FinalCall() {
    return (
        <Section tone="paper" id="final-cta" className="py-24 text-center md:py-40">
            <h2 className={`${headline} mx-auto max-w-[14ch] text-[clamp(2.75rem,8vw,7rem)] leading-[1.02]`}>
                Let’s build what’s next, together.
            </h2>
            <div className="mt-10">
                <Link to="/book-demo" className={buttons.dark}>Book a Demo with Zappcode</Link>
            </div>
        </Section>
    );
}
