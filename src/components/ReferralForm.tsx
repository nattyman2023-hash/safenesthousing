'use client';

import { useRef, useState } from 'react';
import type { Service } from '@prisma/client';
import { useHydrated } from '@/lib/use-hydrated';
import { Icon } from './Icons';

/**
 * Public referral form as a guided, four-step journey. Every field stays in the one <form> (later
 * steps are only hidden), so the submission is exactly the same FormData the API always received.
 * Nothing is saved to the browser between steps: a half-finished referral left on a shared device
 * could put someone at risk.
 */
const STEPS = [
  { id: 'referrer', title: 'About you', intro: 'The person making the referral, so we can follow up with you.' },
  { id: 'person', title: 'The person being referred', intro: 'Share only what is safe. Initials or an agreed identifier are fine.' },
  { id: 'needs', title: 'Their situation and needs', intro: 'Keep it factual and limited to what we need for an initial assessment.' },
  { id: 'review', title: 'Review and send', intro: 'Check the details, confirm consent, and send the referral securely.' }
] as const;

const REVIEW_FIELDS: { step: number; label: string; name: string }[] = [
  { step: 0, label: 'Your name', name: 'referrerName' }, { step: 0, label: 'Organisation', name: 'referrerOrganisation' }, { step: 0, label: 'Your email', name: 'referrerEmail' }, { step: 0, label: 'Your phone', name: 'referrerPhone' }, { step: 0, label: 'Your role', name: 'referrerRole' }, { step: 0, label: 'Relationship', name: 'relationship' },
  { step: 1, label: 'Name or identifier', name: 'personName' }, { step: 1, label: 'Age range', name: 'ageRange' }, { step: 1, label: 'Safe contact details', name: 'contactDetails' }, { step: 1, label: 'Anonymous domestic-abuse referral', name: 'anonymousDomesticAbuse' },
  { step: 2, label: 'Requested service', name: 'serviceId' }, { step: 2, label: 'Current location', name: 'currentLocation' }, { step: 2, label: 'What is happening now', name: 'housingSituation' }, { step: 2, label: 'Support needs', name: 'supportNeeds' }, { step: 2, label: 'Known risks', name: 'knownRisks' }, { step: 2, label: 'Accessibility needs', name: 'accessibilityNeeds' }, { step: 2, label: 'Funding route', name: 'fundingRoute' }
];

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function ReferralForm({ services }: { services: Pick<Service, 'id' | 'title'>[] }) {
  const hydrated = useHydrated();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [review, setReview] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const last = STEPS.length - 1;

  const controlsIn = (index: number) => [...(formRef.current?.querySelectorAll<Control>(`[data-step="${index}"] :is(input, select, textarea)`) ?? [])].filter((control) => control.name !== 'website');

  /** Validates one step; reports the first problem in place and returns false. */
  const validateStep = (index: number) => {
    const invalid = controlsIn(index).find((control) => !control.checkValidity());
    if (!invalid) return true;
    if (index !== step) setStep(index);
    requestAnimationFrame(() => invalid.reportValidity());
    return false;
  };

  const snapshot = () => {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const values: Record<string, string> = {};
    for (const field of REVIEW_FIELDS) {
      const raw = data.get(field.name);
      if (field.name === 'serviceId') values[field.name] = services.find((service) => service.id === raw)?.title ?? '';
      else if (field.name === 'anonymousDomesticAbuse') values[field.name] = raw === 'on' ? 'Yes' : 'No';
      else values[field.name] = typeof raw === 'string' ? raw.trim() : '';
    }
    setReview(values);
  };

  const goTo = (index: number) => {
    if (index > step) {
      for (let current = step; current < index; current += 1) if (!validateStep(current)) return;
    }
    if (index === last) snapshot();
    setStep(index);
    setFurthest((value) => Math.max(value, index));
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < last) { goTo(step + 1); return; }
    for (let index = 0; index <= last; index += 1) if (!validateStep(index)) return;
    setState('sending'); setMessage('');
    const formElement = event.currentTarget;
    try {
      const response = await fetch('/api/referrals', { method: 'POST', body: new FormData(formElement) });
      const result = await response.json();
      if (response.ok) { window.location.assign(`/referral-success?reference=${encodeURIComponent(result.reference)}`); return; }
      setState('error'); setMessage(result.error ?? 'We could not save that referral. Please try again.');
    } catch {
      setState('error'); setMessage('We could not reach the server. Check your connection and try again; nothing has been sent yet.');
    }
    formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return <form ref={formRef} className="form-card" onSubmit={submit} method="post" noValidate>
    <h2>Referral form</h2>
    <p>All information is held securely and used only to assess this referral. It takes about ten minutes. You can use an anonymous identifier for domestic-abuse referrals.</p>
    {message && <div className="form-error" role="alert">{message}</div>}
    <div className="danger-callout"><Icon name="alert" size={18} /><span><strong>Immediate danger?</strong> Call 999. This form is not monitored as an emergency service.</span></div>

    <ol className="wizard-progress" style={{ '--steps': STEPS.length } as React.CSSProperties} aria-label="Referral steps">
      {STEPS.map((item, index) => <li key={item.id} className={index === step ? 'is-current' : index < step || index <= furthest ? 'is-done' : ''} aria-current={index === step ? 'step' : undefined}>
        <button type="button" onClick={() => goTo(index)} disabled={!hydrated || index > furthest}><span>{index + 1}. {item.title}</span></button>
      </li>)}
    </ol>

    <div className="wizard-step" data-step="0" hidden={step !== 0}>
      <div className="wizard-step-head"><h3>{STEPS[0].title}</h3><p>{STEPS[0].intro}</p></div>
      <div className="form-grid">
        <div className="form-field"><label htmlFor="referrerName">Your name</label><input id="referrerName" name="referrerName" required minLength={2} autoComplete="name" /></div>
        <div className="form-field"><label htmlFor="referrerOrganisation">Organisation</label><input id="referrerOrganisation" name="referrerOrganisation" autoComplete="organization" /></div>
        <div className="form-field"><label htmlFor="referrerEmail">Your email</label><input id="referrerEmail" name="referrerEmail" type="email" required autoComplete="email" /><p className="form-hint">We send your reference number here.</p></div>
        <div className="form-field"><label htmlFor="referrerPhone">Your phone</label><input id="referrerPhone" name="referrerPhone" type="tel" inputMode="tel" autoComplete="tel" /></div>
        <div className="form-field"><label htmlFor="referrerRole">Your role</label><input id="referrerRole" name="referrerRole" autoComplete="organization-title" placeholder="e.g. support worker" /></div>
        <div className="form-field"><label htmlFor="relationship">Relationship to the person</label><input id="relationship" name="relationship" placeholder="e.g. key worker, self-referral" /></div>
      </div>
    </div>

    <div className="wizard-step" data-step="1" hidden={step !== 1}>
      <div className="wizard-step-head"><h3>{STEPS[1].title}</h3><p>{STEPS[1].intro}</p></div>
      <div className="form-grid">
        <div className="form-field full"><label htmlFor="personName">Name or permitted anonymous identifier</label><input id="personName" name="personName" required minLength={2} autoComplete="off" /><p className="form-hint">If it isn&apos;t safe to share their name yet, use initials or an identifier you have agreed with them.</p></div>
        <div className="form-field"><label htmlFor="ageRange">Age range</label><select id="ageRange" name="ageRange" defaultValue=""><option value="">Choose an age range</option><option>Under 18</option><option>18–25</option><option>26–49</option><option>50+</option><option>Prefer not to say</option></select></div>
        <div className="form-field"><label htmlFor="contactDetails">Safe contact details</label><input id="contactDetails" name="contactDetails" autoComplete="off" placeholder="Only a safe way to make contact" /></div>
        <div className="form-field full"><label className="checkbox-row"><input type="checkbox" name="anonymousDomesticAbuse" /><span><strong>This is an anonymous domestic-abuse referral</strong><small>I cannot safely provide identifying details yet.</small></span></label></div>
      </div>
    </div>

    <div className="wizard-step" data-step="2" hidden={step !== 2}>
      <div className="wizard-step-head"><h3>{STEPS[2].title}</h3><p>{STEPS[2].intro}</p></div>
      <div className="form-grid">
        <div className="form-field full"><label htmlFor="serviceId">Requested service</label><select id="serviceId" name="serviceId" defaultValue={services.length === 1 ? services[0].id : ''} required><option value="">Choose a service</option>{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select></div>
        <div className="form-field full"><label htmlFor="currentLocation">Current location or housing situation</label><textarea id="currentLocation" name="currentLocation" required minLength={2} className="is-short" placeholder="e.g. sofa-surfing with a friend in Leeds" /></div>
        <div className="form-field full"><label htmlFor="housingSituation">What is happening now?</label><textarea id="housingSituation" name="housingSituation" required minLength={10} placeholder="Current housing, what has changed, and what feels most urgent." /></div>
        <div className="form-field full"><label htmlFor="supportNeeds">Support needs</label><textarea id="supportNeeds" name="supportNeeds" required minLength={10} placeholder="Anything that will help us understand how to respond well." /></div>
        <div className="form-field full"><label htmlFor="knownRisks">Known risks</label><textarea id="knownRisks" name="knownRisks" className="is-short" placeholder="Keep this factual. Do not include details that are not needed for initial triage." /></div>
        <div className="form-field"><label htmlFor="accessibilityNeeds">Accessibility and communication needs</label><input id="accessibilityNeeds" name="accessibilityNeeds" placeholder="e.g. step-free access, interpreter" /></div>
        <div className="form-field"><label htmlFor="fundingRoute">Funding route</label><input id="fundingRoute" name="fundingRoute" placeholder="If known" /></div>
      </div>
    </div>

    <div className="wizard-step" data-step="3" hidden={step !== 3}>
      <div className="wizard-step-head"><h3>{STEPS[3].title}</h3><p>{STEPS[3].intro}</p></div>
      <div className="review-list">
        {[0, 1, 2].map((group) => <section className="review-group" key={group} aria-label={STEPS[group].title}>
          <div className="review-group-head"><span>{STEPS[group].title}</span><button type="button" onClick={() => goTo(group)}>Edit</button></div>
          <dl>{REVIEW_FIELDS.filter((field) => field.step === group).map((field) => <div key={field.name}><dt>{field.label}</dt><dd className={review[field.name] ? undefined : 'is-empty'}>{review[field.name] || 'Not provided'}</dd></div>)}</dl>
        </section>)}
      </div>
      <div className="form-grid" style={{ marginTop: 22 }}>
        <div className="form-field full"><label className="checkbox-row"><input type="checkbox" name="consentGiven" required /><span>The person has consented to this referral, or I have a lawful safeguarding basis to share it. <span className="text-danger" aria-hidden="true">*</span></span></label></div>
        <div className="form-field full"><label className="checkbox-row"><input type="checkbox" name="privacyAcknowledged" required /><span>I have read the <a href="/privacy" target="_blank" rel="noopener">privacy notice</a> and understand how this information will be used. <span className="text-danger" aria-hidden="true">*</span></span></label></div>
      </div>
    </div>

    <input name="website" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
    <div className="wizard-nav">
      {step > 0 ? <button type="button" className="button button-ghost" onClick={() => goTo(step - 1)}><Icon name="arrow-left" size={16} /> Back</button> : <span className="wizard-nav-meta">Step 1 of {STEPS.length} · Fields marked <span className="text-danger">*</span> are required</span>}
      {step < last
        ? <button type="submit" className="button button-primary" disabled={!hydrated}>Continue <Icon name="arrow" size={16} /></button>
        : <button type="submit" className="button button-primary" disabled={!hydrated || state === 'sending'}>{state === 'sending' ? 'Sending referral…' : 'Submit referral'}</button>}
    </div>
  </form>;
}
