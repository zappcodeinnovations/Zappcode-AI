import { ArrowRight } from 'lucide-react';
import { Flap, Reveal } from './parts';
import { goTo } from './scroll';

/** The closing panel runs the full content width, so its edges line up with the sections above. */
export default function FinalCall() {
  return (
    <section className="ld-screen bg-gradient-to-b from-white to-[#F4F5FA] text-[#0B1030]">
      <div className="ld-wrap">
        <Reveal className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="text-[clamp(2rem,min(3.9vw,7.4vh),3.8rem)] font-bold leading-[1.12] tracking-tight">
              Our Founders Are Only in London for a <span className="text-gradient-brand">Limited Time</span>
            </h2>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600 lg:text-lg">
              Don't miss the chance to talk directly with the people building Zappcode. Slots are filling up.
            </p>
          </div>
          <div className="flex flex-col items-center gap-8">
            <p className="flex flex-col items-center gap-2 text-[clamp(1.5rem,2.4vw,2.3rem)]">
              <Flap text="LIMITED" />
              <Flap text="SLOTS" delay={250} />
            </p>
            <button onClick={() => goTo('book-meeting')} className="ld-slot">
              Book your slot <span aria-hidden="true"><ArrowRight className="h-3.5 w-3.5" /></span>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
