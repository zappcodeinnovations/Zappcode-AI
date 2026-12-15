import type { ReactNode } from 'react';
import HeroCore from '../components/home/HeroCore';
import DemoShowcase from '../components/DemoShowcase';
import agentVideo from '../assets/ai-agent.mp4';
import ProblemStatement from '../components/ProblemStatement';
import ProcessReveal from '../components/home/ProcessReveal';
import Agents from '../components/home/Agents';
import ProductStack from '../components/home/ProductStack';
import Industries from '../components/home/Industries';
import BusinessImpact from '../components/BusinessImpact';
import WhyZappcode from '../components/WhyZappcode';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';
import Buddy from '../components/home/Buddy';
import OpeningCurtain from '../components/home/OpeningCurtain';

// A section with the little robot at its side. Clipping keeps a peeking robot from widening the page.
function Perch({ children }: { children: ReactNode }) {
    return <div className="relative overflow-x-clip">{children}</div>;
}

export default function HomePage() {
    return (
        <main>
            <OpeningCurtain />
            {/* The banner renders the Navbar itself */}
            <HeroCore />
            <DemoShowcase src={agentVideo} label="the nine AI agents video" />
            <Perch>
                <ProblemStatement />
                <Buddy pose="peek" from="left" className="-left-[9px] top-6 hidden w-[clamp(84px,7.4vw,142px)] min-[1260px]:block" />
            </Perch>
            <ProcessReveal />
            <Agents />
            <Perch>
                <ProductStack />
                <Buddy pose="peek" from="right" className="-right-[9px] top-6 hidden w-[clamp(80px,6.8vw,130px)] min-[1260px]:block" />
            </Perch>
            <Industries />
            <BusinessImpact />
            <WhyZappcode />
            <Perch>
                <FinalCTA />
                <Buddy pose="peek" from="left" className="-left-[9px] top-16 hidden w-[clamp(84px,7.4vw,142px)] min-[1260px]:block" />
            </Perch>
            <Footer />
        </main>
    );
}
