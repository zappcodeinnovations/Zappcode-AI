import { Link } from 'react-router-dom';
import { LayoutGrid, Building2, BookOpen, Send, ShieldCheck, Lock, Euro, ChevronRight } from 'lucide-react';
import footerLogo from '../assets/site-logo.png';

const socialIcons = [
  {
    label: 'LinkedIn',
    d: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  },
  {
    label: 'Instagram',
    d: 'M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153.555.556.9 1.11 1.152 1.772.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.152 1.772c-.556.555-1.11.9-1.772 1.152-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.152 4.884 4.884 0 0 1-1.153-1.772c-.246-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.25a1.25 1.25 0 1 0-2.5 0 1.25 1.25 0 0 0 2.5 0zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  },
  {
    label: 'Facebook',
    d: 'M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z',
  },
];

const navColumns = [
  {
    title: 'Platform',
    icon: LayoutGrid,
    color: 'text-blue-600',
    links: [
      { label: 'Home', path: '/', isRouter: true },
      { label: 'Solution', path: '/#solution', isRouter: false },
      { label: 'How it Works', path: '/solution/how-it-works', isRouter: true },
      { label: 'Demand Forecasting', path: '/solution/demand-forecasting', isRouter: true },
      { label: 'ERP Integration', path: '/solution/erp-integration', isRouter: true },
      // { label: 'Pricing', path: '#', isRouter: false },
    ],
  },
  {
    title: 'Company',
    icon: Building2,
    color: 'text-orange-500',
    links: [
      { label: 'About Us', path: '/about', isRouter: true },
      { label: 'ZappKode Solutions', path: '/about-zappkode', isRouter: true },
      { label: 'Contact Us', path: '/contact', isRouter: true },
      { label: 'Blog', path: '#', isRouter: false },
      { label: 'Careers', path: '#', isRouter: false },
      { label: 'Privacy Policy', path: '/privacy-policy', isRouter: true },
      { label: 'Terms of Service', path: '/terms-and-conditions', isRouter: true },
    ],
  },
  {
    title: 'Resources',
    icon: BookOpen,
    color: 'text-purple-600',
    links: [
      { label: 'Agents', path: '/agents', isRouter: true },
      { label: 'Industries', path: '/#use-cases', isRouter: false },
      { label: 'London Event', path: '/london', isRouter: true },
      // { label: 'Case Studies', path: '#', isRouter: false },
      // { label: 'Documentation', path: '#', isRouter: false },
      // { label: 'Webinars', path: '#', isRouter: false },
      // { label: 'Help Center', path: '#', isRouter: false },
    ],
  },
];

export default function LondonFooter() {
  return (
    <footer className="bg-[#0B1120] py-8 md:py-16 px-4 md:px-8 border-t border-white/5 relative z-10">
      <div className="max-w-[1300px] mx-auto bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 md:p-12 shadow-sm border border-white/10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_auto_auto_auto_380px] gap-12 lg:gap-10 pb-12 border-b border-white/10">

          {/* Brand Section (Left) */}
          <div className="flex flex-col pr-4">
            <div className="flex items-center mb-6 md:mb-8">
              <img
                src={footerLogo}
                loading="lazy" decoding="async"
                alt="Zappcode AI"
                className="h-10 md:h-12 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              />
            </div>
            <h3 className="text-xl md:text-[22px] font-bold text-white mb-4 font-sans leading-snug">
              Demand intelligence,<br />driven by <span className="text-orange-500">AI.</span>
            </h3>
            <p className="text-slate-400 text-[15px] leading-[1.7] mb-8 max-w-[320px]">
              We help businesses predict, plan, and perform with our Decision Intelligence Platform powered by 9 AI Agents.
            </p>

            <div className="w-24 h-0.5 bg-gradient-to-r from-blue-500 to-orange-400 rounded-full mb-8" />

            <p className="font-caveat text-xl text-orange-400 mb-6 font-medium tracking-wide">
              Let's build the future together.
            </p>

            <div className="flex gap-3">
              {socialIcons.map(({ label, d }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-10 h-10 rounded-[10px] bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all shadow-sm hover:shadow-md"
                >
                  <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
                    <path d={d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Columns (Middle) */}
          {navColumns.map((col) => {
            const Icon = col.icon;
            return (
              <div key={col.title} className="flex flex-col min-w-[130px]">
                <div className="flex items-center gap-2 mb-8">
                  <Icon className={`w-5 h-5 ${col.color}`} strokeWidth={2.5} />
                  <h4 className={`font-bold text-[16px] ${col.color}`}>{col.title}</h4>
                </div>
                <div className="flex flex-col gap-5">
                  {col.links.map((link) => (
                    <div key={link.label} className="group flex items-center justify-between cursor-pointer">
                      {link.isRouter ? (
                        <Link to={link.path} className="text-[14.5px] font-semibold text-slate-400 group-hover:text-white transition-colors">
                          {link.label}
                        </Link>
                      ) : (
                        <a href={link.path} className="text-[14.5px] font-semibold text-slate-400 group-hover:text-white transition-colors">
                          {link.label}
                        </a>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-500 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Subscribe Card (Right) */}
          <div className="bg-black/20 rounded-[1.5rem] p-7 md:p-9 flex flex-col border border-white/10 shadow-sm relative overflow-hidden">
            {/* Placeholder for 3D graphic */}
            <div className="w-full h-32 mb-8 relative flex justify-center items-center">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-purple-500/10 rounded-2xl opacity-60" />
              <div className="w-40 h-28 bg-white/5 backdrop-blur-sm rounded-xl shadow-md border border-white/10 flex items-end justify-around p-4 z-10">
                <div className="w-4 bg-orange-200/20 rounded-t-sm h-1/3" />
                <div className="w-4 bg-orange-300/40 rounded-t-sm h-1/2" />
                <div className="w-4 bg-orange-400/60 rounded-t-sm h-3/4" />
                <div className="w-4 bg-orange-500 rounded-t-sm h-full" />
              </div>
              {/* Abstract floaters */}
              <div className="absolute w-6 h-6 bg-orange-400 rounded-md top-2 left-4 blur-[1px] opacity-40 rotate-12" />
              <div className="absolute w-8 h-8 bg-purple-400 rounded-full bottom-2 right-4 blur-[2px] opacity-30" />
            </div>

            <p className="text-slate-400 font-medium text-[15px] mb-1.5">AI moves fast.</p>
            <h4 className="text-white font-bold text-[22px] mb-4 tracking-tight">Stay ahead with Zappcode.</h4>
            <p className="text-slate-400 text-[14px] leading-relaxed mb-8">
              Get the latest updates, insights, and resources delivered to your inbox.
            </p>

            <div className="w-full flex flex-col gap-3 mt-auto">
              <input
                type="email"
                placeholder="Enter email address"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-[14px] text-white placeholder-slate-500 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all font-sans shadow-sm"
              />
              <button className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl px-4 py-3.5 text-[14px] font-bold flex items-center justify-center gap-2 hover:opacity-95 hover:-translate-y-[1px] transition-all shadow-[0_4px_15px_rgba(249,115,22,0.3)]">
                Subscribe <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col md:flex-row items-center gap-4 text-[13px] font-medium text-slate-500">
            <p>© {new Date().getFullYear()} Zappcode Innovations Pvt. Ltd. All rights reserved.</p>
            <div className="hidden md:block w-px h-4 bg-white/10" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-orange-400" strokeWidth={2} />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[13px] font-bold text-white">SOC 2</span>
                <span className="text-[12px] text-slate-500 font-medium">Compliant</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
                <Lock className="w-5 h-5 text-orange-400" strokeWidth={2} />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[13px] font-bold text-white">ISO 27001</span>
                <span className="text-[12px] text-slate-500 font-medium">Certified</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center text-white">
                  <Euro className="w-4 h-4" strokeWidth={2.5} />
                </div>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[13px] font-bold text-white">GDPR</span>
                <span className="text-[12px] text-slate-500 font-medium">Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
