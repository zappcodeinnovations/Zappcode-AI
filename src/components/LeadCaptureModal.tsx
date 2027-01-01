import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Check, ChevronDown, User, Mail, Building2, Factory, PenLine } from 'lucide-react';
import logo from '../assets/navbar-logo.png';
import RobotMascot from './RobotMascot';
import ShyRobot from './ShyRobot';
import LeadBrief from './LeadBrief';
import { SEND_FAILED, sendEnquiry } from './enquiry';
import { useCurtainOpen } from './home/curtain';
import type { Lead } from './LeadBrief';
import type { ShyPose } from './ShyRobot';

const sizes = ['1-50', '51-200', '201-1000', '1000+'];

const label = 'mb-1.5 block text-[13px] font-semibold text-slate-700';
const field = (bad?: string) =>
  `w-full rounded-xl border-2 bg-slate-50 py-2.5 pl-10 pr-3 text-[16px] text-slate-900 placeholder:text-slate-400 transition-[border-color,background-color,box-shadow] focus:bg-white focus:outline-none focus:ring-4 md:text-sm ${bad ? 'border-red-500 focus:ring-red-100' : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'}`;
const textFields = [
  { name: 'name', text: 'Name *', type: 'text', hint: 'John Doe', auto: 'name', Icon: User },
  { name: 'email', text: 'Work Email *', type: 'email', hint: 'john@company.com', auto: 'email', Icon: Mail },
  { name: 'company', text: 'Company Name *', type: 'text', hint: 'Company Ltd.', auto: 'organization', Icon: Building2 },
] as const;
type Required = (typeof textFields)[number]['name'];

/** What is wrong with a required field, worded as what to do about it. */
const problem = (name: Required, value: string) => {
  const v = value.trim();
  if (name === 'name') return v ? undefined : 'Enter your name';
  if (name === 'company') return v ? undefined : 'Enter your company name';
  if (!v) return 'Enter your work email';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? undefined : 'Enter an email like name@company.com';
};

// each part of the form arrives a beat after the one above it
const arrive = (order: number) => ({ animationDelay: `${120 + order * 45}ms` });

const fieldIcon = 'pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 peer-focus:text-blue-600';
const gradientButton = 'bg-gradient-brand flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 font-bold text-white shadow-[0_12px_28px_rgba(37,99,235,0.28)] transition-shadow hover:shadow-[0_16px_36px_rgba(37,99,235,0.42)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
const bubble = 'absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-2xl rounded-bl-none border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_8px_22px_rgba(15,23,42,0.16)] sm:left-auto sm:-top-3 sm:translate-x-0';

export default function LeadCaptureModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [viewState, setViewState] = useState<'form' | 'success' | 'exit-intent'>('form');
  const [formData, setFormData] = useState<Lead>({ name: '', email: '', company: '', industry: '', otherIndustry: '', size: '', challenge: '' });
  const [shyPose, setShyPose] = useState<ShyPose | null>(null); // held while a choice is hovered
  const [errors, setErrors] = useState<Partial<Record<Required, string>>>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const pageOpen = useCurtainOpen(); // the seconds count from when the homepage is in view, not from its opening film

  useEffect(() => {
    if (!pageOpen) return;
    const hasBeenShown = sessionStorage.getItem('zappcode_modal_shown');
    // the contact page already is the form, so no popup over it
    if (!hasBeenShown && window.location.pathname !== '/contact') {
      const timer = setTimeout(() => setIsOpen(true), 7000);
      return () => clearTimeout(timer);
    }
  }, [pageOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    sessionStorage.setItem('zappcode_modal_shown', 'true');
  }, []);

  const handleCloseClick = useCallback(() => {
    if (viewState === 'form') {
      setViewState('exit-intent');
    } else {
      handleClose();
    }
  }, [viewState, handleClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) handleCloseClick();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleCloseClick]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => before?.focus({ preventScroll: true });
  }, [isOpen]);

  const keepFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panel.current) return;
    const stops = [...panel.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]')].filter((el) => el.offsetParent);
    const first = stops[0];
    const last = stops[stops.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || at === panel.current)) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first?.focus(); }
  };

  const validateForm = () => {
    const found: Partial<Record<Required, string>> = {};
    for (const { name } of textFields) {
      const wrong = problem(name, formData[name]);
      if (wrong) found[name] = wrong;
    }
    setErrors(found);
    const first = textFields.find((f) => found[f.name]);
    if (first) document.getElementById(`lead-${first.name}`)?.focus();
    return !first;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || !validateForm()) return;
    setSending(true);
    setFailed(false);
    const industry = formData.industry === 'Other' ? formData.otherIndustry || 'Other' : formData.industry;
    const sent = await sendEnquiry({
      source: 'Consultation popup',
      name: formData.name,
      email: formData.email,
      company: formData.company,
      message: [formData.challenge, industry && `Industry: ${industry}`, formData.size && `Company size: ${formData.size}`].filter(Boolean).join(' | '),
    });
    setSending(false);
    if (sent) setViewState('success');
    else setFailed(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const ready = textFields.every((f) => !problem(f.name, formData[f.name]));
  const sizeAt = sizes.indexOf(formData.size);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-headline"
          onKeyDown={keepFocus}
        >
          <style>{`
            @keyframes lead-in { from { opacity: 0; transform: translateY(10px); } }
            .lead-in { animation: lead-in 420ms cubic-bezier(0.23,1,0.32,1) backwards; }
            @media (prefers-reduced-motion: reduce) { .lead-in { animation: none; } }
          `}</style>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={handleCloseClick}
          />

          {/* Modal Container */}
          <motion.div
            ref={panel}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            className="relative flex outline-none max-h-[95vh] w-full max-w-[960px] flex-col overflow-hidden rounded-[28px] bg-white text-slate-900 shadow-[0_30px_80px_rgba(15,23,42,0.35)] [color-scheme:light] md:max-h-[92vh]"
          >
            <div aria-hidden="true" className="bg-gradient-brand h-1.5 shrink-0" />

            <button
              type="button"
              onClick={handleCloseClick}
              className="absolute right-4 top-5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition-[color,border-color,transform] hover:rotate-90 hover:border-orange-400 hover:text-orange-600 focus-visible:outline-2 focus-visible:outline-blue-600"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="custom-scrollbar flex min-h-0 flex-col overflow-y-auto overflow-x-hidden rounded-b-[28px] md:flex-row">
              {/* LEFT COLUMN (Hidden on Mobile) */}
              <div className="relative hidden shrink-0 flex-col justify-center bg-[#F4F7FF] p-9 md:flex md:w-[44%]">
                <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#DBE5FF_1px,transparent_1px),linear-gradient(90deg,#DBE5FF_1px,transparent_1px)] bg-[size:32px_32px] opacity-70 [mask-image:linear-gradient(160deg,black,transparent_70%)]" />
                <div className="relative">
                  <img src={logo} alt="Zappcode AI" className="-ml-2 mb-5 h-14 object-contain" />
                  <h2 className="font-display text-balance text-[2.05rem] leading-[1.14]">
                    Let's Build Your <span className="text-gradient-brand">AI Advantage</span> Together
                  </h2>
                  <p className="mt-3 text-pretty text-[14px] leading-relaxed text-slate-600 [@media(max-height:760px)]:hidden">
                    Share your business challenge with us and our team will show you exactly how Zappcode's AI agents can help.
                  </p>
                  <LeadBrief lead={formData} ready={ready} />
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="relative flex w-full flex-col p-5 sm:p-7 md:w-[56%] md:p-9">
                <div className="mb-3 flex md:hidden">
                  <img src={logo} alt="Zappcode AI" className="h-10 object-contain" />
                </div>

              <div className="flex-grow flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {viewState === 'form' && (
                    <motion.div
                      key="form"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="w-full"
                    >
                      <h3 id="modal-headline" className="lead-in mb-5 pr-12 font-display text-[1.7rem] leading-tight sm:text-[2rem]" style={arrive(0)}>
                        Book a Free Consultation
                      </h3>

                      <form onSubmit={handleSubmit} noValidate>
                        <div className="grid grid-cols-1 gap-x-3.5 sm:grid-cols-2">
                          {textFields.map(({ name, text, type, hint, auto, Icon }, i) => {
                            const done = !errors[name] && !problem(name, formData[name]);
                            return (
                              <div key={name} className="lead-in" style={arrive(1 + i)}>
                                <label htmlFor={`lead-${name}`} className={label}>{text}</label>
                                <div className="relative">
                                  <input
                                    id={`lead-${name}`}
                                    type={type}
                                    name={name}
                                    required
                                    autoComplete={auto}
                                    value={formData[name]}
                                    onChange={handleInputChange}
                                    onBlur={() => setErrors((prev) => ({ ...prev, [name]: problem(name, formData[name]) }))}
                                    aria-invalid={!!errors[name]}
                                    aria-describedby={errors[name] ? `lead-${name}-error` : undefined}
                                    className={`peer !pr-9 ${field(errors[name])}`}
                                    placeholder={hint}
                                  />
                                  <Icon className={fieldIcon} aria-hidden="true" />
                                  <Check size={17} strokeWidth={3} aria-hidden="true" className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${done ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} />
                                </div>
                                {/* the line is always there, so a message never pushes the form about */}
                                <p id={`lead-${name}-error`} role="alert" className="min-h-[20px] pt-0.5 text-[12px] font-medium text-red-600">{errors[name]}</p>
                              </div>
                            );
                          })}
                          <div className="lead-in" style={arrive(4)}>
                            <label htmlFor="lead-industry" className={label}>Industry</label>
                            <div className="relative">
                              <select
                                id="lead-industry"
                                name="industry"
                                value={formData.industry}
                                onChange={handleInputChange}
                                className={`peer cursor-pointer appearance-none truncate !pr-9 ${field()}`}
                              >
                                <option value="">Select Industry</option>
                                <option value="Manufacturing">Manufacturing</option>
                                <option value="Retail">Retail</option>
                                <option value="Pharma">Pharma</option>
                                <option value="FMCG">FMCG</option>
                                <option value="E-Commerce">E-Commerce</option>
                                <option value="Other">Other</option>
                              </select>
                              <Factory className={fieldIcon} aria-hidden="true" />
                              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                            </div>
                          </div>
                          {formData.industry === 'Other' && (
                            <div className="lead-in mb-5 max-sm:mt-4 sm:col-span-2">
                              <label htmlFor="lead-other-industry" className={label}>
                                Which industry? <span className="font-medium text-slate-500">(Optional)</span>
                              </label>
                              <div className="relative">
                                <input
                                  id="lead-other-industry"
                                  type="text"
                                  name="otherIndustry"
                                  value={formData.otherIndustry}
                                  onChange={handleInputChange}
                                  className={`peer ${field()}`}
                                  placeholder="For example, logistics or healthcare"
                                />
                                <PenLine className={fieldIcon} aria-hidden="true" />
                              </div>
                            </div>
                          )}
                        </div>

                        <fieldset className="lead-in" style={arrive(5)}>
                          <legend className={label}>Company Size</legend>
                          <div className="relative grid grid-cols-4 rounded-full border-2 border-slate-200 bg-slate-50 p-1">
                            {/* the choice slides from one size to the next */}
                            <span aria-hidden="true" className={`absolute bottom-1 left-1 top-1 w-[calc((100%-8px)/4)] rounded-full bg-blue-600 shadow-[0_6px_14px_rgba(37,99,235,0.35)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none ${sizeAt < 0 ? 'opacity-0' : 'opacity-100'}`} style={{ transform: `translateX(${Math.max(sizeAt, 0) * 100}%)` }} />
                            {sizes.map((size) => (
                              <button
                                key={size}
                                type="button"
                                aria-pressed={formData.size === size}
                                aria-label={`${size} employees`}
                                onClick={() => setFormData((prev) => ({ ...prev, size: prev.size === size ? '' : size }))}
                                className={`relative cursor-pointer rounded-full py-2 text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${formData.size === size ? 'text-white' : 'text-slate-600 hover:text-blue-700'}`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </fieldset>

                        <div className="lead-in mt-4" style={arrive(6)}>
                          <label htmlFor="lead-challenge" className={label}>
                            What's your biggest supply chain challenge? <span className="font-medium text-slate-500">(Optional)</span>
                          </label>
                          <textarea
                            id="lead-challenge"
                            name="challenge"
                            value={formData.challenge}
                            onChange={handleInputChange}
                            rows={2}
                            className={`resize-none !pl-3.5 ${field()}`}
                            placeholder="Tell us a bit about your current bottlenecks..."
                          />
                        </div>

                        <div className="lead-in mt-4" style={arrive(7)}>
                          <button type="submit" className={`group ${gradientButton} transition-transform duration-150 active:scale-[0.98]`}>
                            {sending ? 'Sending…' : 'Get My Free Consultation'} <ArrowRight className="h-5 w-5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1" aria-hidden="true" />
                          </button>
                          {failed && <p role="alert" className="mt-3 text-center text-[13px] font-medium text-red-600">{SEND_FAILED}</p>}
                          <p className="mt-3 text-center text-[12px] text-slate-500">No spam. We respect your privacy.</p>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {viewState === 'success' && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center text-center h-full w-full max-w-md mx-auto py-2"
                    >
                      {/* Happy, talking robot */}
                      <div className="relative mb-2 flex justify-center w-36 h-48 sm:w-40 sm:h-52 mx-auto">
                        <RobotMascot mood="happy" className="w-full h-full" />

                        <motion.div
                          initial={{ opacity: 0, scale: 0.7, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay: 0.7, type: 'spring', damping: 14 }}
                          className={`${bubble} sm:-right-4 md:-right-14`}
                        >
                          <span>Thanks! I'm already on it 🎉</span>

                        </motion.div>
                      </div>

                      <motion.h3
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="mb-1 font-display text-[1.9rem] text-slate-900"
                      >
                        Thank You!
                      </motion.h3>
                      <p className="mb-1 text-[14px] font-semibold text-slate-800">Your consultation request has been received.</p>
                      <p className="mb-4 px-2 text-[13px] leading-relaxed text-slate-600">
                        Our experts will review your information and get back to you within 24 hours.
                      </p>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mb-4 w-full rounded-2xl border-2 border-blue-100 bg-[#F4F7FF] p-4 text-left"
                      >
                        <div className="mb-2 flex items-center gap-2 border-b border-blue-100 pb-2">
                          <h4 className="text-[13px] font-bold text-slate-900">What's Next?</h4>
                        </div>

                        <ul className="space-y-2">
                          {[
                            "We'll analyze your requirements",
                            'Match you with the right AI expert',
                            'Schedule your personalized consultation',
                          ].map((text, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.5 + i * 0.1 }}
                              className="flex items-start gap-3"
                            >
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                                <Check className="h-2.5 w-2.5" strokeWidth={4} aria-hidden="true" />
                              </span>
                              <span className="text-[13px] text-slate-700">{text}</span>
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>

                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleClose}
                        className={gradientButton}
                      >
                        Close
                      </motion.button>
                    </motion.div>
                  )}

                  {viewState === 'exit-intent' && (
                    <motion.div
                      key="exit"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center justify-center text-center h-full w-full max-w-md mx-auto py-2"
                    >
                      <div className="mx-auto mb-2 w-[210px] sm:w-[240px]">
                        <ShyRobot say="Aww, leaving already? 🥺" pose={shyPose} />
                      </div>

                      <h3 className="mb-2 font-display text-[1.9rem] leading-tight text-slate-900">Wait — Before You Go!</h3>
                      <p className="mb-6 px-1 text-[14px] leading-relaxed text-slate-600 sm:px-2">
                        Get a free 15-minute AI readiness check instead? No form needed, just a quick chat.
                      </p>

                      <div className="flex flex-col w-full gap-3">
                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`${gradientButton} relative overflow-hidden`}
                          onClick={() => { setShyPose(null); setViewState('form'); }}
                          onMouseEnter={() => setShyPose('squint')}
                          onMouseLeave={() => setShyPose(null)}
                          onFocus={() => setShyPose('squint')}
                          onBlur={() => setShyPose(null)}
                        >
                          <motion.div
                            animate={{ x: [-100, 300] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                            className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[30deg]"
                          />
                          Yes, Chat Now
                        </motion.button>
                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => { setShyPose(null); handleClose(); }}
                          onMouseEnter={() => setShyPose('flop')}
                          onMouseLeave={() => setShyPose(null)}
                          onFocus={() => setShyPose('flop')}
                          onBlur={() => setShyPose(null)}
                          className="w-full cursor-pointer rounded-full border-2 border-slate-200 py-3 font-bold text-slate-600 transition-colors hover:border-slate-400 hover:text-slate-900"
                        >
                          No, Thanks
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}