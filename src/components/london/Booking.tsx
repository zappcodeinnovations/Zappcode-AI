import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './parts';
import MessageForm from './MessageForm';
import { EMPTY, type FormValues } from './formValues';

// 1 October 2026 is a Thursday: four blank cells come before it in a Sunday-first week.
const BLANKS = 4;
const iso = (day: number) => `2026-10-${String(day).padStart(2, '0')}`;

export default function Booking() {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const set = (name: keyof FormValues, value: string) => setValues((v) => ({ ...v, [name]: value }));

  return (
    <section id="book-meeting" className="ld-screen bg-white">
      <div className="ld-wrap">
        <Reveal className="mb-[clamp(12px,2.4vh,28px)] text-center">
          <h2 className="mt-1 text-[clamp(1.6rem,min(3vw,4.6vh),2.4rem)] font-bold tracking-tight text-[#0B1030]">Get in <span className="text-gradient-brand">Touch</span></h2>
        </Reveal>

        <div className="grid items-stretch gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal className="ld-card flex flex-col bg-[#F4F5FA] p-6 text-[#0B1030]">
            <h3 className="font-head mb-4 text-xl font-bold text-[#0F172A]">Book a Meeting</h3>
            <p className="text-[13px] text-slate-600">30 minutes, in person or virtual.</p>

            <fieldset className="flex-1 py-4">
              <legend className="font-robo mb-2 text-xs font-bold uppercase tracking-wider">October 2026</legend>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="font-bold text-slate-500">{d}</span>)}
                {Array.from({ length: BLANKS }, (_, i) => <span key={`b${i}`} />)}
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                  const open = day >= 15 && day <= 25;
                  const picked = values.preferredDate === iso(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={!open}
                      aria-pressed={picked}
                      aria-label={`${day} October 2026`}
                      onClick={() => set('preferredDate', picked ? '' : iso(day))}
                      className={`ld-day h-[clamp(30px,4.6vh,42px)] rounded-md font-semibold ${picked ? 'bg-gradient-brand text-white' : open ? 'cursor-pointer border border-blue-200 bg-white text-[#1D4ED8]' : 'text-slate-400'}`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <p aria-live="polite" className="mt-2 min-h-4 text-xs text-[#1D4ED8]">
                {values.preferredDate && 'Added to the message form as your preferred date.'}
              </p>
            </fieldset>

            <a href="https://calendly.com/zappcode" target="_blank" rel="noreferrer" className="ld-btn bg-gradient-brand justify-center text-white">
              Book on Calendly <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>

          <div id="contact-form" className="scroll-mt-20">
            <Reveal delay={0.1} className="ld-card flex h-full flex-col p-6">
              <h3 className="font-head mb-4 text-xl font-bold text-[#0F172A]">Send a Message</h3>
              <MessageForm values={values} onChange={set} />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
