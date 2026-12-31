import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent, InputHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import type { GoalId } from '../../data/ukEcommerceContent';
import { agency, enquiryCopy, enquiryDestination } from '../../data/ukEcommerceContent';
import Panel from './Panel';
import { body, display, orangeButton, quick } from './ukShared';

// "Where would you like your store to grow?" The last panel: the invitation on the left and the form
// beside it (below it on phones), on the same black grid. Only a name and an email are needed.
// Every consultation button on the page leads here.
// "Request sent" appears only after the mail service has accepted the message; if it doesn't, the
// visitor keeps everything they entered and gets an email link with it already written out.

type Field = 'name' | 'email' | 'store';
type Values = Record<Field | 'message', string>;
type Errors = Partial<Record<Field, string>>;
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; email: string } | { kind: 'failed' };

const EMPTY: Values = { name: '', email: '', store: '', message: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// A web address with or without https://, e.g. mystore.co.uk
const STORE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i;

function check(values: Values) {
    const errors: Errors = {};
    if (!values.name.trim()) errors.name = 'Please add your name.';
    if (!values.email.trim()) errors.email = 'Please add your work email.';
    else if (!EMAIL.test(values.email.trim())) errors.email = 'That email address doesn’t look complete.';
    if (values.store.trim() && !STORE.test(values.store.trim())) errors.store = 'That web address doesn’t look complete. Try something like mystore.co.uk.';
    return errors;
}

const goalOf = (id: GoalId | '') => enquiryCopy.goals.find((g) => g.id === id);

/** The goal and the visitor's own words, as the agency reads them. */
const brief = (values: Values, goal: GoalId | '') =>
    [`Goal: ${goalOf(goal)?.label ?? 'not chosen'}`, `Message: ${values.message.trim() || 'none given'}`].join('\n');

function mailtoLink(values: Values, goal: GoalId | '') {
    const store = values.store.trim();
    const subject = `Free consultation request from ${values.name.trim()}${store ? ` (${store})` : ''}`;
    const body = [`Name: ${values.name.trim()}`, `Work email: ${values.email.trim()}`, `Store URL: ${store || 'not given'}`, brief(values, goal)].join('\n');
    return `mailto:${agency.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const ring = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-uk-orange';
const optional = <span className="font-normal text-uk-fog"> (optional)</span>;

// A boxed field on the dark panel: a clear edge at rest, orange while in use, the alert colour in error
// (which stays while the field is being corrected).
const field = (invalid: boolean) =>
    `block w-full min-w-0 border bg-uk-canvas px-4 text-[17px] text-uk-cream outline-hidden placeholder:text-uk-fog/80 focus:ring-2 ${quick} ${invalid ? 'border-uk-alert ring-2 ring-uk-alert/35' : 'border-uk-cream/35 hover:border-uk-cream/60 focus:border-uk-orange focus:ring-uk-orange/40'}`;

function FieldError({ id, children }: { id: string; children: string }) {
    return (
        <p id={id} className="mt-2 flex items-start gap-2 text-[16px] leading-snug text-uk-alert">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 size-[1.1em] shrink-0 fill-current"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm0 11.75a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM10 5a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1Z" /></svg>
            {children}
        </p>
    );
}

function TextField({ name, label, required, error, ...input }: { name: Field; label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
    const id = `enquiry-${name}`;
    return (
        <div className="min-w-0">
            <label htmlFor={id} className="block text-[16px] font-medium text-uk-cream">{label}{!required && optional}</label>
            <input
                {...input}
                id={id}
                name={name}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`mt-2 min-h-13 scroll-mt-40 text-ellipsis ${field(Boolean(error))}`}
            />
            {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
        </div>
    );
}

export default function EnquirySection() {
    const [goal, setGoal] = useState<GoalId | ''>('');
    const [values, setValues] = useState<Values>(EMPTY);
    const [errors, setErrors] = useState<Errors>({});
    const [status, setStatus] = useState<Status>({ kind: 'idle' });
    const doneRef = useRef<HTMLDivElement>(null);

    const sending = status.kind === 'sending';

    // the form is replaced by the confirmation, so move keyboard focus onto it
    useEffect(() => {
        if (status.kind === 'sent') doneRef.current?.focus();
    }, [status.kind]);

    const change = (field: keyof Values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setValues((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (sending) return;
        const found = check(values);
        setErrors(found);
        const first = (['name', 'email', 'store'] as const).find((f) => found[f]);
        if (first) {
            document.getElementById(`enquiry-${first}`)?.focus();
            return;
        }

        setStatus({ kind: 'sending' });
        try {
            const response = await fetch(enquiryDestination.url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    service_id: enquiryDestination.serviceId,
                    template_id: enquiryDestination.templateId,
                    user_id: enquiryDestination.publicKey,
                    template_params: {
                        full_name: values.name.trim(),
                        work_email: values.email.trim(),
                        contact_no: 'N/A',
                        position_role: 'UK e-commerce enquiry (/uk/digital-marketing)',
                        company_name: values.store.trim() || 'N/A',
                        preferred_date: 'N/A',
                        supply_chain_challenge: brief(values, goal),
                    },
                }),
            });
            if (!response.ok) throw new Error(`Enquiry not accepted: ${response.status} ${await response.text()}`);
            setStatus({ kind: 'sent', email: values.email.trim() });
            setValues(EMPTY);
            setGoal('');
        } catch (error) {
            console.error(error);
            setStatus({ kind: 'failed' });
        }
    };

    return (
        <Panel id="enquiry" labelledBy="enquiry-title" from="left" className="mb-3 [color-scheme:dark]">
            <div className="grid gap-y-10 py-12 lg:grid-cols-12 lg:gap-x-6 lg:py-20">
                <div className="lg:col-span-5">
                    <h2 id="enquiry-title" className={`${display} max-w-[13ch] text-[clamp(2.5rem,5.4vw,5.25rem)] leading-[0.95] text-balance`}>
                        {enquiryCopy.title[0]}<span className="text-uk-orange">{enquiryCopy.title[1]}</span>
                    </h2>
                    <p className={`mt-6 max-w-[27rem] text-pretty text-uk-cream/85 lg:mt-8 ${body}`}>{enquiryCopy.intro}</p>
                </div>

                <div className="border border-uk-cream/15 bg-uk-surface p-5 sm:p-8 lg:col-span-7 lg:p-10 xl:p-12">
                    {status.kind === 'sent' ? (
                        <div ref={doneRef} tabIndex={-1} role="status" className="scroll-mt-40 outline-hidden">
                            <p className={`${display} text-[2.5rem] leading-none`}>Request sent</p>
                            <p className="mt-5 border-t border-uk-cream/20 pt-5 text-[18px] leading-relaxed wrap-anywhere">Thank you. We’ll reply to {status.email} to arrange your consultation.</p>
                        </div>
                    ) : (
                        <form noValidate onSubmit={submit} className="min-w-0">
                            <fieldset className="min-w-0">
                                <legend className="text-[16px] font-medium text-uk-cream">{enquiryCopy.question}{optional}</legend>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {enquiryCopy.goals.map((g) => (
                                        <label
                                            key={g.id}
                                            className={`group inline-flex min-h-12 cursor-pointer items-center gap-2.5 px-4 text-[16px] font-medium shadow-[inset_0_0_0_1px_rgb(255_246_233/0.35)] hover:shadow-[inset_0_0_0_1px_rgb(255_246_233/0.7)] has-checked:bg-uk-cream has-checked:text-uk-canvas has-checked:shadow-none has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-uk-orange ${quick}`}
                                        >
                                            {/* choosing is optional, so choosing the same goal again clears it */}
                                            <input type="radio" name="goal" value={g.id} checked={goal === g.id} onChange={() => setGoal(g.id)} onClick={() => goal === g.id && setGoal('')} className="sr-only" />
                                            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0 fill-none stroke-current">
                                                <circle cx="10" cy="10" r="8.75" strokeWidth="1.5" />
                                                <path d="M6 10.4l2.8 2.8L14.2 7.8" strokeWidth="2" className="opacity-0 group-has-checked:opacity-100" />
                                            </svg>
                                            {g.label}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            <div className="mt-8 grid items-start gap-x-6 gap-y-6 sm:grid-cols-2">
                                <TextField name="name" label="Name" required autoComplete="name" value={values.name} onChange={change('name')} error={errors.name} />
                                <TextField name="email" label="Work email" required type="email" autoComplete="email" spellCheck={false} autoCapitalize="none" value={values.email} onChange={change('email')} error={errors.email} />
                                <div className="sm:col-span-2">
                                    {/* a plain text box, so "mystore.co.uk" is accepted without https:// */}
                                    <TextField name="store" label="Store URL" type="text" inputMode="url" autoComplete="url" spellCheck={false} autoCapitalize="none" placeholder="mystore.co.uk" value={values.store} onChange={change('store')} error={errors.store} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label htmlFor="enquiry-message" className="block text-[16px] font-medium text-uk-cream">Message{optional}</label>
                                    <textarea id="enquiry-message" name="message" rows={3} placeholder={enquiryCopy.prompt} value={values.message} onChange={change('message')} className={`mt-2 resize-y py-3 leading-relaxed ${field(false)}`} />
                                </div>
                            </div>

                            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                                <button
                                    type="submit"
                                    // aria-disabled rather than disabled, so keyboard focus stays on the button while it sends
                                    aria-disabled={sending || undefined}
                                    className={`w-full aria-disabled:opacity-70 sm:w-auto ${orangeButton}`}
                                >
                                    {sending ? 'Sending…' : enquiryCopy.submit}
                                </button>
                                <p className="text-[16px] leading-snug text-uk-fog">
                                    How we handle your details: <Link to="/privacy-policy" className={`text-uk-cream underline underline-offset-4 ${ring}`}>privacy policy</Link>.
                                </p>
                            </div>

                            <div role="status" className="empty:hidden">
                                {status.kind === 'failed' && (
                                    <p className="mt-7 border-t-2 border-uk-alert pt-4 text-[17px] leading-relaxed">
                                        Your request didn’t reach us, and everything you entered is still here. Please try again, or{' '}
                                        <a href={mailtoLink(values, goal)} className={`underline decoration-uk-orange underline-offset-4 ${ring}`}>email it to {agency.email}</a>.
                                    </p>
                                )}
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </Panel>
    );
}
