'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONSENT_CATEGORIES, OPEN_CONSENT_EVENT, openConsentSettings, readConsent, writeConsent, type OptionalCategory } from '@/lib/consent';

/**
 * Cookie banner and preferences dialog. Accept and Reject carry equal weight and sit side by side,
 * optional categories start switched off, and the choice can be changed at any time from the
 * footer's "Cookie settings" link (ICO guidance on storage and access technologies).
 */
export function CookieConsent() {
  const [banner, setBanner] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [choice, setChoice] = useState<Record<OptionalCategory, boolean>>({ preferences: false, analytics: false });
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const existing = readConsent();
    // Deferred so the banner never competes with the first paint of the page itself.
    const timer = window.setTimeout(() => setBanner(!existing), 400);
    const open = () => {
      const current = readConsent();
      setChoice({ preferences: current?.preferences ?? false, analytics: current?.analytics ?? false });
      setDialog(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => { window.clearTimeout(timer); window.removeEventListener(OPEN_CONSENT_EVENT, open); };
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLElement>('input, button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDialog(false);
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = [...panelRef.current.querySelectorAll<HTMLElement>('button, input, a[href]')];
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [dialog]);

  const decide = (next: Record<OptionalCategory, boolean>) => { writeConsent(next); setBanner(false); setDialog(false); };

  return <>
    {banner && !dialog && <section className="consent-banner" role="region" aria-label="Cookie choices">
      <div>
        <h2>Your privacy, your choice</h2>
        <p>We only use cookies that are strictly necessary for this site to work. With your permission we may later use optional cookies to remember preferences or understand how the site is used. Read our <Link href="/cookies">cookie policy</Link>.</p>
      </div>
      <div className="consent-actions">
        <button type="button" className="button button-ghost" onClick={openConsentSettings}>Manage choices</button>
        <button type="button" className="button button-secondary" onClick={() => decide({ preferences: false, analytics: false })}>Reject non-essential</button>
        <button type="button" className="button button-primary" onClick={() => decide({ preferences: true, analytics: true })}>Accept all</button>
      </div>
    </section>}
    {dialog && <div className="consent-dialog" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(false); }}>
      <div className="consent-panel" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="consent-title">
        <h2 id="consent-title">Cookie settings</h2>
        <p>Choose which optional cookies we may use. You can change this at any time from the “Cookie settings” link at the bottom of every page.</p>
        {CONSENT_CATEGORIES.map((category) => <div className="consent-category" key={category.id}>
          <h3 id={`consent-${category.id}`}>{category.title}</h3>
          {category.id === 'necessary'
            ? <span className="consent-always">Always on</span>
            : <label className="switch"><input type="checkbox" aria-labelledby={`consent-${category.id}`} checked={choice[category.id]} onChange={(event) => setChoice((current) => ({ ...current, [category.id]: event.target.checked }))} /><span aria-hidden="true" /></label>}
          <p>{category.description}</p>
        </div>)}
        <div className="consent-actions">
          <button type="button" className="button button-secondary" onClick={() => decide({ preferences: false, analytics: false })}>Reject non-essential</button>
          <button type="button" className="button button-secondary" onClick={() => decide(choice)}>Save my choices</button>
          <button type="button" className="button button-primary" onClick={() => decide({ preferences: true, analytics: true })}>Accept all</button>
        </div>
      </div>
    </div>}
  </>;
}

export function CookieSettingsButton({ children = 'Cookie settings', className }: { children?: React.ReactNode; className?: string }) {
  return <button type="button" className={className} onClick={openConsentSettings}>{children}</button>;
}
