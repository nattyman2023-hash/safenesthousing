'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useHydrated } from '@/lib/use-hydrated';

/**
 * Internal referral intake.
 *
 * `services` must be the list produced by getReferralSelectableServices(), which applies
 * exactly the rule POST /api/crm/referrals enforces. The form therefore never offers an
 * option the endpoint will reject, and when no service is eligible it says so instead of
 * presenting a menu that cannot be submitted.
 */
export function CrmReferralForm({ services }: { services: { id: string; title: string }[] }) {
  const hydrated = useHydrated();
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const noServices = services.length === 0;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState('sending'); setMessage('');
    const formElement = event.currentTarget;
    const response = await fetch('/api/crm/referrals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(formElement).entries())) });
    const result = await response.json();
    if (response.ok) { setState('success'); setMessage(`Referral ${result.reference} saved.`); formElement.reset(); } else { setState('error'); setMessage(result.error ?? 'We could not save the referral.'); }
  }
  return <form className="form-card" onSubmit={submit} method="post">
    <h2>Referral details</h2>
    <p>Keep the initial record factual and limited to what is needed for triage.</p>
    {message && <div className={state === 'success' ? 'form-success' : 'form-error'} role="status">{message}</div>}
    {noServices && <div className="form-notice" role="status">No service can accept a referral yet. A service must exist in this organisation and be published before referrals can be recorded. Publish one in <Link href="/crm/settings/services">Settings → Services</Link>. Every service offered here is one the referral endpoint accepts.</div>}

    <fieldset className="form-section">
      <legend><span className="form-step">1</span>Person and service</legend>
      <div className="form-grid">
        <div className="form-field"><label htmlFor="personName">Person or permitted identifier</label><input id="personName" name="personName" required autoComplete="off" /></div>
        <div className="form-field"><label htmlFor="serviceId">Requested service</label><select id="serviceId" name="serviceId" defaultValue={services.length === 1 ? services[0].id : ''} required disabled={noServices}><option value="">Choose a service</option>{services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}</select></div>
        <div className="form-field"><label htmlFor="risk">Initial risk level</label><select id="risk" name="risk" defaultValue="Medium"><option>Low</option><option>Medium</option><option>High</option></select></div>
      </div>
    </fieldset>

    <fieldset className="form-section">
      <legend><span className="form-step">2</span>Referrer</legend>
      <div className="form-grid">
        <div className="form-field"><label htmlFor="referrerName">Referrer name</label><input id="referrerName" name="referrerName" required /></div>
        <div className="form-field"><label htmlFor="referrerEmail">Referrer email</label><input id="referrerEmail" name="referrerEmail" type="email" required /></div>
        <div className="form-field full"><label htmlFor="referrerOrganisation">Referrer organisation</label><input id="referrerOrganisation" name="referrerOrganisation" /></div>
      </div>
    </fieldset>

    <fieldset className="form-section">
      <legend><span className="form-step">3</span>Situation and needs</legend>
      <div className="form-grid">
        <div className="form-field full"><label htmlFor="currentLocation">Current location or housing situation</label><textarea id="currentLocation" name="currentLocation" required className="is-short" /></div>
        <div className="form-field full"><label htmlFor="housingSituation">What is happening now?</label><textarea id="housingSituation" name="housingSituation" required /></div>
        <div className="form-field full"><label htmlFor="supportNeeds">Support needs</label><textarea id="supportNeeds" name="supportNeeds" required /></div>
        <div className="form-field full"><label htmlFor="knownRisks">Known risks</label><textarea id="knownRisks" name="knownRisks" className="is-short" /></div>
      </div>
    </fieldset>

    <div className="form-actions">
      <p className="form-hint">The referral is logged as new and appears in the referrals queue for triage.</p>
      <button className="crm-button crm-button-primary" disabled={!hydrated || state === 'sending' || noServices}>{state === 'sending' ? 'Saving…' : 'Save referral'}</button>
    </div>
  </form>;

}
