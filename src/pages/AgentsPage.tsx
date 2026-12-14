import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { primaryButton } from '../components/ProductSections';
import AgentCell, { display, focusRing, press } from '../components/agents/AgentCell';

// The nine agents as a robot cell. This page keeps its own look on purpose, apart from the homepage.

export default function AgentsPage() {
    return (
        <>
            <Navbar />

            <main className="bg-white text-[#0B1030]">
                <AgentCell />

                <section className="bg-[#0F172A] px-5 py-24 text-center text-white md:px-10">
                    <h2 className={`${display} text-balance text-[clamp(2.1rem,4.6vw,4rem)] leading-[1.06]`}>All nine agents, live in 48 hours.</h2>
                    <p className="mx-auto mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-slate-300">
                        No code changes. No six-month integration. Plugs into your existing ERP, POS and spreadsheets, and goes live
                        before your next planning cycle.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link to="/book-demo" className={`${primaryButton} items-center`}>Book a Demo</Link>
                        <Link to="/about" className={`${press} ${focusRing} inline-flex min-h-12 items-center rounded-full border-2 border-white/25 px-8 text-[15px] font-bold hover:bg-white/10`}>Learn About Us</Link>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}
