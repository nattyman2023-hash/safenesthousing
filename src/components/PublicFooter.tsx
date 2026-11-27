import Link from 'next/link';
import { BrandLockup } from './BrandLogo';
import { CookieSettingsButton } from './CookieConsent';
import { ORGANISATION, REGISTERED_OFFICE_ONE_LINE } from '@/lib/organisation';

export function PublicFooter() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div><BrandLockup onDark /><p className="footer-copy">A safe place to land. The support to move on.</p></div>
      <div><p className="footer-label">Explore</p><div className="footer-links"><Link href="/about">About us</Link><Link href="/services">Our services</Link><Link href="/properties">Our properties</Link><Link href="/news">News &amp; stories</Link><Link href="/safeguarding">Safeguarding</Link></div></div>
      <div><p className="footer-label">Talk to us</p><div className="footer-links"><a href="mailto:contact@safenesthousing.org.uk">contact@safenesthousing.org.uk</a><a href="tel:01134601358">0113 460 1358</a><Link href="/contact">Contact us</Link><Link href="/referrals">Make a referral</Link></div></div>
      <div className="footer-urgent"><p className="footer-label">Urgent help</p><p>In immediate danger, call <strong>999</strong>.</p><p>National Domestic Abuse Helpline (free, 24/7): <strong>0808 2000 247</strong>.</p></div>
    </div>
    <div className="container footer-bottom"><span>© {new Date().getFullYear()} {ORGANISATION.legalName}</span><div><Link href="/privacy">Privacy</Link><Link href="/cookies">Cookies</Link><CookieSettingsButton /><Link href="/accessibility">Accessibility</Link><Link href="/staff/login">Staff login</Link></div></div>
    <p className="container footer-legal">{ORGANISATION.legalName} is a {ORGANISATION.companyType.toLowerCase()} registered in {ORGANISATION.registeredIn}, company number {ORGANISATION.companyNumber}. Registered office: {REGISTERED_OFFICE_ONE_LINE}.</p>
  </footer>;
}
