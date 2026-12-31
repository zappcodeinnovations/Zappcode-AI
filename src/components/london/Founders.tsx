import { Crown, Settings, Star, TrendingUp } from 'lucide-react';
import founderImg from '../../assets/founder-cutout.webp';
import coFounderImg from '../../assets/cofounder-cutout.webp';
import { Reveal, SectionHead } from './parts';

// Same photographs and words as the About page.
const founders = [
  {
    name: 'Sanjog Meshram', title: 'Founder & CEO', image: founderImg, tone: '#2563EB', RoleIcon: Crown, FactIcon: Star,
    bio: "Guiding the vision, strategy, and execution behind Zappcode's mission to democratize AI for every enterprise.",
    fact: '10+ Years in Tech Leadership', sub: 'Founder & CEO. Builder. Visionary.',
  },
  {
    name: 'Rashmi Joshi', title: 'Co-Founder & COO', image: coFounderImg, tone: '#DB2777', RoleIcon: Settings, FactIcon: TrendingUp,
    bio: 'Operations expert focused on turning AI into real-world business impact.',
    fact: 'Turning AI into Business Impact', sub: 'AI Innovation. Impact. Growth.',
  },
];

export default function Founders() {
  return (
    <section className="ld-screen ld-grid bg-[#F8FAFC]">
      <div className="ld-wrap">
        <SectionHead
          center
          eyebrow="Who you'll meet"
          title="The People Behind"
          accent="Zappcode"
          text="Sanjog and Rashmi will be personally meeting businesses across London — bring your questions directly to the people building the product."
        />
        <div className="mt-[clamp(14px,3vh,32px)] grid gap-5 lg:grid-cols-2">
          {founders.map(({ name, title, image, tone, RoleIcon, FactIcon, bio, fact, sub }, i) => (
            <Reveal key={name} delay={i * 0.1} className="ld-card grid overflow-hidden sm:grid-cols-[1fr_1fr]">
              <div className="relative min-h-[clamp(340px,52vh,460px)] overflow-hidden" style={{ background: `radial-gradient(closest-side, ${tone}30, transparent)` }}>
                <img src={image} alt={name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top pt-5" />
              </div>
              <div className="flex flex-col justify-center p-6">
                <h3 className="text-[clamp(1.7rem,min(2.4vw,4.4vh),2.6rem)] font-bold leading-tight tracking-tight text-[#0F172A]">{name}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold" style={{ color: tone }}><RoleIcon className="h-4 w-4" /> {title}</p>
                <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">{bio}</p>
                <span aria-hidden="true" className="my-[clamp(12px,2.4vh,22px)] h-px" style={{ background: `linear-gradient(90deg, ${tone}, transparent)` }} />
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white" style={{ background: tone }}><FactIcon className="h-5 w-5" /></span>
                  <p className="leading-snug"><b className="block text-sm font-bold text-[#0F172A]">{fact}</b><span className="text-xs text-slate-500">{sub}</span></p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
