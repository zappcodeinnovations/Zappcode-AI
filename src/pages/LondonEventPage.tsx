import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Hero from '../components/london/Hero';
import Questions from '../components/london/Questions';
import TalkPass from '../components/london/TalkPass';
import Capabilities from '../components/london/Capabilities';
import Proof from '../components/london/Proof';
import Founders from '../components/london/Founders';
import Booking from '../components/london/Booking';
import FinalCall from '../components/london/FinalCall';
import '../components/london/london.css';
import { useFitSections } from '../components/london/useFitSections';

export default function LondonEventPage() {
  const main = useFitSections<HTMLElement>();
  return (
    <div className="ld-page bg-white">
      <Navbar />
      <main ref={main}>
        <Hero />
        <Questions />
        <TalkPass />
        <Capabilities />
        <Proof />
        <Founders />
        <Booking />
        <FinalCall />
      </main>
      <Footer />
    </div>
  );
}
