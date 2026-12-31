import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Building2, BookOpen, ShieldCheck, Lock, Euro } from 'lucide-react';
import footerLogo from '../assets/footer-logo.png';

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

const badges = [
  { icon: ShieldCheck, title: 'SOC 2', status: 'Compliant' },
  { icon: Lock, title: 'ISO 27001', status: 'Certified' },
  { icon: Euro, title: 'GDPR', status: 'Ready' },
];

// Full-width, square-edged footer. Every column starts on the same top line.
// A page can give the brand column its own heading and line; every other page keeps the defaults.
export default function Footer({ heading, intro }: { heading?: ReactNode; intro?: ReactNode }) {
  return (
    <footer className="w-full border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-6 py-10 md:px-12 md:py-12">
        <div className="grid grid-cols-2 items-start gap-x-8 gap-y-9 md:grid-cols-3 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-x-20 xl:gap-x-28">

          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            {/* The logo file has empty space around it, so negative margins line it up with the text. */}
            <img src={footerLogo} alt="Zappcode AI" loading="lazy" decoding="async" className="-ml-[11px] -mt-[18px] -mb-[20px] w-[140px]" />
            <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
              {heading ?? <>Demand intelligence,<br />driven by <span className="text-blue-600">AI.</span></>}
            </h3>
            <p className="mb-4 max-w-[380px] text-[14px] leading-[1.65] text-slate-500">
              {intro ?? 'We help businesses predict, plan, and perform with our Decision Intelligence Platform powered by 9 AI Agents.'}
            </p>
            {/* The tagline and the social links share one line. */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="font-caveat text-lg font-medium tracking-wide text-blue-600">
                Let's build the future together.
              </p>
              <div className="flex gap-2">
                {socialIcons.map(({ label, d }) => (
                  <a
                    key={label}
                    href="#"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center border border-gray-200 text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
                      <path d={d} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Link columns */}
          {navColumns.map(({ title, icon: Icon, color, links }) => (
            <nav key={title} aria-label={title}>
              <div className={`mb-4 flex h-6 items-center gap-2 ${color}`}>
                <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2.5} />
                <h4 className="text-[16px] font-bold">{title}</h4>
              </div>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label} className="text-[14.5px] font-medium text-slate-600">
                    {link.isRouter ? (
                      <Link to={link.path} className="transition-colors hover:text-blue-600">{link.label}</Link>
                    ) : (
                      <a href={link.path} className="transition-colors hover:text-blue-600">{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 bg-[#F8FAFC]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-6 py-4 md:flex-row md:px-12">
          <p className="text-center text-[13px] font-medium text-slate-500">
            © {new Date().getFullYear()} Zappcode Innovations Pvt. Ltd. All rights reserved.
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {badges.map(({ icon: Icon, title, status }) => (
              <li key={title} className="flex items-center gap-2 text-[13px]">
                <Icon aria-hidden="true" className="h-5 w-5 text-blue-600" strokeWidth={2} />
                <span className="font-bold text-slate-900">{title}</span>
                <span className="font-medium text-slate-500">{status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
