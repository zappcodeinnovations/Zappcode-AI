import { Link } from 'react-router-dom';
import SignalField from './SignalField';
import { buttons, headline } from './styles';

export default function Hero() {
    return (
        <section className="relative isolate overflow-hidden bg-[#07081A] px-3 text-white md:px-8">
            <SignalField />
            {/* Dims the network behind the text so it stays easy to read. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,8,26,0.82)_0%,rgba(7,8,26,0.6)_45%,rgba(7,8,26,0)_70%)] lg:bg-[linear-gradient(90deg,rgba(7,8,26,0.82)_0%,rgba(7,8,26,0.62)_38%,rgba(7,8,26,0)_62%)]"
            />

            {/* Below lg the bottom padding is the room where the brain is drawn. */}
            <div className="mx-auto flex min-h-[100svh] max-w-[1320px] flex-col border-x border-white/10 px-4 pb-[min(96vw,490px)] pt-24 md:px-10 md:pt-28 lg:pb-6">
                <div className="my-auto py-6">
                    <h1 className={`${headline} max-w-[13ch] text-[clamp(2.6rem,min(5.8vw,10vh),5.5rem)] leading-[1.04]`}>
                        AI that predicts demand, so you never have to guess
                    </h1>
                    <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-slate-300">
                        9 smart AI agents work together to watch your supply chain and make decisions in real time, helping you
                        stay ahead before problems even happen.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link to="/book-demo" className={buttons.orange}>Book a Free Demo</Link>
                        <a href="#how-it-works" className={buttons.ghost}>See How It Works</a>
                    </div>
                </div>
                <p className="pr-12 text-[14px] text-slate-400">
                    Trusted by teams in FMCG, retail, pharma, manufacturing and e-commerce.
                </p>
            </div>
        </section>
    );
}
