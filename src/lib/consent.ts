/**
 * Cookie consent (UK GDPR + PECR). The visitor's choice is stored in a first-party cookie, so it
 * works without an account and the server never has to know who chose what.
 *
 * Strictly necessary cookies (the staff session cookie) need no consent and are always on. Every
 * other category is OFF until the visitor switches it on. Anything optional added later — analytics,
 * embedded media, preference storage — must check `hasConsent(category)` before it runs, and should
 * listen for CONSENT_EVENT so a withdrawal takes effect without a reload.
 *
 * Bump CONSENT_VERSION whenever the categories or what they cover change: everyone is asked again.
 */
export const CONSENT_COOKIE = 'sn_consent';
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_DAYS = 180;
export const CONSENT_EVENT = 'sn:consent-change';
export const OPEN_CONSENT_EVENT = 'sn:open-consent';

export type OptionalCategory = 'preferences' | 'analytics';
export type ConsentState = { version: number; decidedAt: string; preferences: boolean; analytics: boolean };

export const CONSENT_CATEGORIES: { id: OptionalCategory | 'necessary'; title: string; description: string }[] = [
  { id: 'necessary', title: 'Strictly necessary', description: 'Keep the site secure and working, such as remembering this cookie choice and keeping staff signed in. These cannot be switched off.' },
  { id: 'preferences', title: 'Preferences', description: 'Remember optional settings you choose on this site. Not used today; nothing is stored unless you allow it.' },
  { id: 'analytics', title: 'Analytics', description: 'Anonymous counts of how pages are used, to improve the site. Not used today; no analytics will run unless you allow it.' }
];

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>;
    if (value.version !== CONSENT_VERSION || typeof value.decidedAt !== 'string') return null;
    return { version: CONSENT_VERSION, decidedAt: value.decidedAt, preferences: value.preferences === true, analytics: value.analytics === true };
  } catch {
    return null;
  }
}

export function serialiseConsent(choice: { preferences: boolean; analytics: boolean }, now = new Date()): ConsentState {
  return { version: CONSENT_VERSION, decidedAt: now.toISOString(), preferences: choice.preferences === true, analytics: choice.analytics === true };
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie.split('; ').find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

export function readConsent(): ConsentState | null {
  return parseConsent(readCookie(CONSENT_COOKIE));
}

export function writeConsent(choice: { preferences: boolean; analytics: boolean }): ConsentState {
  const state = serialiseConsent(choice);
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  return state;
}

/** True only when the visitor has actively allowed the category. Necessary is always true. */
export function hasConsent(category: OptionalCategory | 'necessary'): boolean {
  if (category === 'necessary') return true;
  return readConsent()?.[category] === true;
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}
