import { ArrowRight, Calendar, MapPin, MessageSquare, Users } from 'lucide-react';
import { Flap, Reveal } from './parts';
import { goTo } from './scroll';

const facts = [
  { icon: Calendar, head: '15 – 25 October 2026', sub: 'London visit dates' },
  { icon: MapPin, head: 'In-person in London', sub: 'Or virtual meeting' },
  { icon: Users, head: 'No obligation', sub: 'Zero sales pitch' },
  { icon: MessageSquare, head: 'Practical discussion', sub: 'Tailored to your business' },
];

/** The invitation, drawn as a boarding pass that slides into view. */
export default function TalkPass() {
  return (
    <section className="ld-screen relative overflow-hidden bg-white">
      <div className="ld-wrap">
        <Reveal className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white text-[#0B1030] lg:grid-cols-[1.5fr_1fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="font-robo mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#2563EB]">Let's talk in London</p>
            <h2 className="text-[clamp(1.6rem,min(3.2vw,5.4vh),2.7rem)] font-bold leading-[1.15] tracking-tight">
              Curious What This Could Look Like for <span className="text-gradient-brand">Your Business?</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-600">
              Meet Sanjog &amp; Rashmi, Zappcode's founders, while they're in London. Bring your business challenge — we'll discuss where AI could realistically add value.
            </p>
            <ul className="mt-[clamp(20px,4vh,36px)] grid gap-4 sm:grid-cols-2">
              {facts.map(({ icon: Icon, head, sub }) => (
                <li key={head} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EFF6FF] text-[#2563EB]"><Icon className="h-[18px] w-[18px]" /></span>
                  <span className="text-sm leading-tight"><b className="block font-semibold">{head}</b><span className="text-xs text-slate-500">{sub}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="ld-stub flex flex-col items-start justify-center gap-5 p-7 sm:p-10">
            <div>
              <p className="font-robo text-[10px] uppercase tracking-[0.2em] text-slate-500">Destination</p>
              <p className="mt-2 text-2xl"><Flap text="LONDON" /></p>
            </div>
            <div>
              <p className="font-robo text-[10px] uppercase tracking-[0.2em] text-slate-500">Window</p>
              <p className="mt-2"><Flap text="15-25 OCT" delay={250} /></p>
            </div>
            <button onClick={() => goTo('book-meeting')} className="ld-btn bg-gradient-brand text-white">
              Choose your date <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
