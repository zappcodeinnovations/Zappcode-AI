import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { sendEnquiry, SEND_FAILED } from '../enquiry';
import type { FormValues } from './formValues';

const fields = [
  { name: 'fullName', label: 'Name', type: 'text', auto: 'name', required: 'Enter your name' },
  { name: 'workEmail', label: 'Email', type: 'email', auto: 'email', required: 'Enter an email like name@company.com' },
  { name: 'contactNo', label: 'Phone', type: 'tel', auto: 'tel', required: 'Enter a phone number' },
  { name: 'position', label: 'Role', type: 'text', auto: 'organization-title', required: '' },
  { name: 'companyName', label: 'Company', type: 'text', auto: 'organization', required: 'Enter your company name' },
  { name: 'preferredDate', label: 'Date', type: 'date', auto: 'off', required: '' },
] as const;

type Name = keyof FormValues;

const problem = (name: Name, value: string) => {
  const field = fields.find((f) => f.name === name);
  if (!field?.required) return '';
  if (!value.trim()) return field.required;
  return name === 'workEmail' && !/^\S+@\S+\.\S+$/.test(value.trim()) ? field.required : '';
};

export default function MessageForm({ values, onChange }: { values: FormValues; onChange: (name: Name, value: string) => void }) {
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const found = Object.fromEntries(fields.map((f) => [f.name, problem(f.name, values[f.name])]));
    setErrors(found);
    const first = fields.find((f) => found[f.name]);
    if (first) { document.getElementById(`london-${first.name}`)?.focus(); return; }
    setSending(true);
    setFailed(false);
    const ok = await sendEnquiry({
      source: 'London page', name: values.fullName, email: values.workEmail, company: values.companyName,
      phone: values.contactNo, role: values.position, date: values.preferredDate, message: values.challenge,
    });
    setSending(false);
    setSent(ok);
    setFailed(!ok);
  };

  if (sent) {
    return (
      <div role="status" className="my-auto py-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#2563EB]" />
        <p className="font-head mt-4 text-xl font-bold text-[#0F172A]">Message Sent Successfully!</p>
        <p className="mx-auto mt-2 max-w-xs text-sm text-slate-600">Thank you for reaching out. Our founders will review your message and reply.</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="grid grid-cols-2 gap-x-3 gap-y-[clamp(6px,1.2vh,12px)]">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`london-${f.name}`} className="ld-label">
            {f.label} {!f.required && <span className="font-normal text-slate-400">(optional)</span>}
          </label>
          <input
            id={`london-${f.name}`}
            type={f.type}
            autoComplete={f.auto}
            required={!!f.required}
            value={values[f.name]}
            onChange={(e) => { onChange(f.name, e.target.value); setErrors((p) => ({ ...p, [f.name]: '' })); }}
            onFocus={() => setErrors((p) => ({ ...p, [f.name]: '' }))}
            onBlur={(e) => { const msg = problem(f.name, e.target.value); setErrors((p) => ({ ...p, [f.name]: msg })); }}
            aria-invalid={!!errors[f.name]}
            aria-describedby={errors[f.name] ? `london-${f.name}-error` : undefined}
            className="ld-input"
          />
          {errors[f.name] && <p id={`london-${f.name}-error`} className="mt-1 text-[11.5px] font-medium text-[#C2410C]">{errors[f.name]}</p>}
        </div>
      ))}
      <div className="col-span-2">
        <label htmlFor="london-challenge" className="ld-label">Message <span className="font-normal text-slate-400">(optional)</span></label>
        <textarea id="london-challenge" rows={2} value={values.challenge} onChange={(e) => onChange('challenge', e.target.value)} className="ld-input resize-none" />
      </div>
      <div className="col-span-2">
        {failed && <p role="alert" className="mb-2 text-center text-xs font-semibold text-[#C2410C]">{SEND_FAILED}</p>}
        <button type="submit" aria-busy={sending} className="ld-btn bg-gradient-brand w-full justify-center text-white">
          {sending ? 'Sending Message...' : <>Send Message <Send className="h-4 w-4" /></>}
        </button>
      </div>
    </form>
  );
}
