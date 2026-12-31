import { useState } from 'react';
import { ArrowRight, Check, Copy, Mail } from 'lucide-react';
import ContactBot from './contact/ContactBot';
import type { BotMood } from './contact/ContactBot';
import { looksLikeNoise, looksLikeNonsense } from './contact/looksLikeNoise';
import { CONTACT_EMAIL, SEND_FAILED, sendEnquiry } from './enquiry';

const TOPICS = ['Book a demo', 'Product question', 'Partnership', 'Something else'];

const ABOUT_TOPIC: Record<string, { picked: string; ask: string }> = {
    'Book a demo': { picked: 'A demo. Great choice.', ask: 'What would you like to see in the demo?' },
    'Product question': { picked: 'Sure, ask me anything about the product.', ask: 'What is your product question?' },
    'Partnership': { picked: 'A partnership. Tell me more.', ask: 'How would you like to partner with us?' },
    'Something else': { picked: 'No problem. Tell me what it is.', ask: 'What do you need help with?' },
};

const NOISE = {
    name: 'Hmm, that does not look like a name.',
    company: 'Is that really your company name?',
    message: 'I could not read that. Can you say it in simple words?',
} as const;

const NEXT = [
    { title: 'We read it', text: 'Your note reaches our team with the topic you picked.' },
    { title: 'We reply', text: 'Expect an answer within one business day.' },
    { title: 'We walk you through it', text: 'See how the agents plug into your ERP and POS.' },
];

const FIELDS = [
    { name: 'name', label: 'Full name', type: 'text', auto: 'name', hint: 'Alex Johnson', wrong: 'Enter your name' },
    { name: 'company', label: 'Company', type: 'text', auto: 'organization', hint: 'Acme Corp', wrong: 'Enter your company name' },
    { name: 'email', label: 'Work email', type: 'email', auto: 'email', hint: 'alex@acme.com', wrong: 'Enter an email like name@company.com' },
    { name: 'message', label: 'What do you need help with?', type: 'area', auto: 'off', hint: 'We run out of stock every festive season…', wrong: 'Write a line about what you need' },
] as const;

type Name = (typeof FIELDS)[number]['name'];
const EMPTY: Record<Name, string> = { name: '', company: '', email: '', message: '' };

const valid = (name: Name, value: string) => (name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) : value.trim().length > 0);

const input = (bad: boolean) =>
    `w-full border-b bg-transparent px-0 py-3 text-[16px] text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 lg:py-1.5 lg:text-[14.5px] ${bad ? 'border-red-500 focus:shadow-[0_1px_0_#EF4444]' : 'border-slate-300 focus:border-blue-600 focus:shadow-[0_1px_0_#2563EB]'}`;

export default function ContactPage() {
    const [form, setForm] = useState(EMPTY);
    const [topic, setTopic] = useState(TOPICS[0]);
    const [bad, setBad] = useState<Partial<Record<Name, boolean>>>({});
    const [state, setState] = useState<'form' | 'sending' | 'sent' | 'failed'>('form');
    const [signal, setSignal] = useState(0);
    const [at, setAt] = useState<Name | 'topic' | null>(null);
    const [copied, setCopied] = useState(false);

    const done = FIELDS.filter((f) => valid(f.name, form[f.name])).length;
    const ready = done === FIELDS.length;
    const first = form.name.trim().split(/\s+/)[0];

    // mashed keys: the field being typed in first, otherwise any field left that way
    const noisy = (['name', 'company', 'message'] as const).filter((n) => (n === 'message' ? looksLikeNonsense : looksLikeNoise)(form[n]));
    const noise = noisy.find((n) => n === at) ?? (at === null ? noisy[0] : undefined);

    const mood: BotMood = state === 'sent' ? 'sent' : state === 'failed' || noise ? 'oops' : ready ? 'ready' : signal ? 'reading' : 'idle';
    const company = form.company.trim().slice(0, 22);

    // what to say about the field the visitor is in right now
    const here =
        at === 'topic' ? ABOUT_TOPIC[topic].picked
        : at === 'name' ? (first ? `Nice to meet you, ${first.slice(0, 18)}.` : 'What is your name?')
        : at === 'company' ? (company ? `${company}, got it.` : 'Which company are you with?')
        : at === 'email' ? (valid('email', form.email) ? 'That email looks good.' : form.email ? 'Almost. It needs an @ and a domain.' : 'Where should we reply? Your work email.')
        : at === 'message' ? (ready ? 'All set. Press send.' : form.message.trim() ? 'I am listening…' : ABOUT_TOPIC[topic].ask)
        : null;

    const says =
        state === 'sent' ? 'Got it. Talk soon!'
        : state === 'failed' ? 'That did not reach us. Try again?'
        : state === 'sending' ? 'Receiving…'
        : noise ? NOISE[noise]
        : here ? here
        : ready ? 'All set. Press send.'
        : valid('email', form.email) ? 'Email noted. Tell me the rest.'
        : first ? `Nice to meet you, ${first.slice(0, 18)}.`
        : 'Hi! Who am I talking to?';

    const type = (name: Name, value: string) => {
        setForm((f) => ({ ...f, [name]: value }));
        setBad((b) => ({ ...b, [name]: false }));
        setSignal((n) => n + 1);
        if (state === 'failed') setState('form');
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (state === 'sending') return;
        const missing = FIELDS.filter((f) => !valid(f.name, form[f.name]));
        if (missing.length) {
            setBad(Object.fromEntries(missing.map((f) => [f.name, true])));
            document.getElementById(`contact-${missing[0].name}`)?.focus();
            return;
        }
        setState('sending');
        const sent = await sendEnquiry({ source: `Contact page: ${topic}`, ...form });
        setState(sent ? 'sent' : 'failed');
    };

    const copy = () => {
        navigator.clipboard?.writeText(CONTACT_EMAIL).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        }).catch(() => {});
    };

    return (
        <section id="contact" className="relative overflow-hidden bg-[#F4F7FD] px-5 pb-16 pt-10 text-slate-900 sm:px-8 lg:pt-0">
            <style>{`
                .contact-grid { background-image: linear-gradient(#2563eb12 1px, transparent 1px), linear-gradient(90deg, #2563eb12 1px, transparent 1px); background-size: 44px 44px; -webkit-mask-image: radial-gradient(ellipse at 50% 30%, #000 20%, transparent 75%); mask-image: radial-gradient(ellipse at 50% 30%, #000 20%, transparent 75%); }
                /* browsers paint autofilled fields blue; holding that change back keeps them see-through */
                #contact input:-webkit-autofill, #contact input:-webkit-autofill:focus { transition: background-color 0s 600000s, color 0s 600000s; }
                .contact-ping { transform-box: fill-box; transform-origin: center; animation: contact-ping 700ms ease-out forwards; }
                @keyframes contact-ping { from { opacity: 1; } to { transform: scale(2.4); opacity: 0; } }
                .contact-blink { transform-box: fill-box; transform-origin: center; animation: contact-blink 4.5s infinite; }
                @keyframes contact-blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(0.1); } }
                .contact-packet { animation: contact-packet 900ms cubic-bezier(0.77, 0, 0.175, 1) forwards; }
                @keyframes contact-packet { from { left: 100%; opacity: 1; } 85% { opacity: 1; } to { left: 0; opacity: 0; } }
                .contact-idle { animation: contact-packet 2.4s linear infinite; }
                .contact-rise { animation: contact-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) both; }
                @keyframes contact-rise { from { opacity: 0; transform: translateY(16px); } }
                @media (prefers-reduced-motion: reduce) { .contact-ping, .contact-packet, .contact-idle { display: none; } .contact-blink, .contact-rise { animation: none; } }
            `}</style>
            <div aria-hidden="true" className="contact-grid pointer-events-none absolute inset-0" />

            <div className="relative mx-auto max-w-[1180px]">
                <div className="grid items-center gap-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[320px_60px_1fr] lg:content-center lg:gap-0 lg:py-3">
                    <div className="contact-rise text-center" style={{ animationDelay: '80ms' }}>
                        <header className="mb-8 lg:mb-[2.5vh]">
                            <h1 className="font-head text-[clamp(2.4rem,6vw,3rem)] font-bold leading-[1.05] tracking-tight lg:text-[2.4rem]">Contact Us</h1>
                            <p className="mt-3 text-pretty text-[15px] leading-relaxed text-slate-600 lg:mt-2 lg:text-[13.5px]">
                                Tell us where demand planning hurts. Your message goes straight down the line to our team.
                            </p>
                        </header>
                        <p aria-live="polite" className="relative mx-auto mb-4 w-fit max-w-[280px] rounded-2xl bg-slate-900 px-5 py-3 font-robo text-[15px] lg:mb-2 lg:px-4 lg:py-2 lg:text-[13px] font-semibold text-white">
                            {says}
                            <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-slate-900" />
                        </p>
                        <ContactBot mood={mood} signal={signal} />
                        <div className="mx-auto mt-6 lg:mt-3 flex w-fit max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 shadow-sm">
                            <Mail size={16} className="shrink-0 text-blue-600" aria-hidden="true" />
                            <a href={`mailto:${CONTACT_EMAIL}`} className="truncate px-1.5 text-[15px] font-semibold hover:text-blue-600">{CONTACT_EMAIL}</a>
                            <button type="button" onClick={copy} aria-label={copied ? 'Email copied' : 'Copy email address'} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform active:scale-95">
                                {copied ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
                            </button>
                        </div>
                        <p className="mt-3 text-[13px] text-slate-500 lg:mt-2">Zappcode AI &middot; India</p>
                    </div>

                    {/* the line: a packet runs along it for every letter typed */}
                    <div aria-hidden="true" className="relative hidden h-0.5 bg-slate-300 lg:block">
                        <span className="contact-idle absolute -top-[2px] h-1.5 w-1.5 rounded-full bg-slate-400" />
                        {signal > 0 && <span key={signal} className="contact-packet absolute -top-[5px] h-3 w-3 rounded-[3px] bg-orange-500 shadow-[0_0_12px_#F97316]" />}
                    </div>

                    <div className="contact-rise lg:pl-8" style={{ animationDelay: '160ms' }}>
                        {state === 'sent' ? (
                            <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                                <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600"><Check size={30} /></span>
                                <h2 className="font-head text-3xl font-bold">Message received</h2>
                                <p className="mt-3 max-w-sm text-slate-600">We will reply to {form.email} within one business day.</p>
                                <button type="button" onClick={() => { setForm(EMPTY); setState('form'); setSignal(0); }} className="mt-6 cursor-pointer font-semibold text-blue-600 underline underline-offset-4">Send another message</button>
                            </div>
                        ) : (
                            <form onSubmit={submit} noValidate>
                                <div className="mb-6 flex gap-1.5 lg:mb-3" role="progressbar" aria-label="Fields completed" aria-valuenow={done} aria-valuemin={0} aria-valuemax={FIELDS.length}>
                                    {FIELDS.map((f, i) => (
                                        <span key={f.name} className="h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                                            <span className={`bg-gradient-brand block h-full origin-left transition-transform duration-300 ${i < done ? 'scale-x-100' : 'scale-x-0'}`} />
                                        </span>
                                    ))}
                                </div>

                                <fieldset className="mb-5 lg:mb-2.5">
                                    <legend className="mb-2 lg:mb-1 text-[13px] font-semibold text-slate-700">Topic</legend>
                                    <div className="flex flex-wrap gap-2">
                                        {TOPICS.map((t) => (
                                            <label key={t} className="cursor-pointer">
                                                <input type="radio" name="topic" className="peer sr-only" checked={topic === t} onChange={() => { setTopic(t); setAt('topic'); setSignal((n) => n + 1); }} onBlur={() => setAt(null)} />
                                                <span className="block rounded-full border border-slate-300 px-4 py-2 text-[13.5px] lg:py-1.5 lg:text-[13px] font-semibold text-slate-600 transition-colors peer-checked:border-slate-900 peer-checked:bg-slate-900 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-blue-200">{t}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                <div className="grid gap-x-4 sm:grid-cols-2">
                                    {FIELDS.map((f) => {
                                        const props = {
                                            id: `contact-${f.name}`, name: f.name, autoComplete: f.auto, placeholder: f.hint, value: form[f.name], required: true,
                                            'aria-invalid': bad[f.name] || undefined,
                                            'aria-describedby': `contact-${f.name}-error`,
                                            onFocus: () => { setAt(f.name); setBad((b) => ({ ...b, [f.name]: false })); },
                                            onBlur: () => { setAt(null); setBad((b) => ({ ...b, [f.name]: !valid(f.name, form[f.name]) })); },
                                        };
                                        return (
                                            <div key={f.name} className={f.name === 'email' || f.name === 'message' ? 'sm:col-span-2' : undefined}>
                                                <label htmlFor={props.id} className="mb-1.5 block text-[13px] lg:mb-1 font-semibold text-slate-700">{f.label}</label>
                                                {f.type === 'area' ? (
                                                    <textarea {...props} rows={2} onChange={(e) => type(f.name, e.target.value)} className={`${input(!!bad[f.name])} resize-y`} />
                                                ) : (
                                                    <input {...props} type={f.type} onChange={(e) => type(f.name, e.target.value)} className={input(!!bad[f.name])} />
                                                )}
                                                <p id={`contact-${f.name}-error`} className="min-h-[22px] pt-0.5 text-[12.5px] lg:min-h-[18px] lg:text-[12px] font-medium text-red-600">{bad[f.name] ? f.wrong : ''}</p>
                                            </div>
                                        );
                                    })}
                                </div>

                                <button type="submit" aria-busy={state === 'sending'} className="bg-gradient-brand group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-4 font-bold lg:mt-1 lg:py-2.5 text-white transition-transform duration-150 active:scale-[0.98]">
                                    {state === 'sending' ? 'Sending…' : 'Send message'}
                                    <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                                </button>
                                {state === 'failed' && <p role="alert" className="mt-3 text-center text-sm font-medium text-red-600">{SEND_FAILED}</p>}
                                <p className="mt-3 text-center text-[12.5px] text-slate-500 lg:mt-2">No spam. Just a real conversation.</p>
                            </form>
                        )}
                    </div>
                </div>

                <ol className="mt-16 lg:mt-6 grid gap-8 md:grid-cols-3">
                    {NEXT.map((step, i) => (
                        <li key={step.title} className="flex gap-4">
                            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-robo font-bold text-white">{i + 1}</span>
                            <div>
                                <h3 className="font-head text-lg font-semibold">{step.title}</h3>
                                <p className="mt-1 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
