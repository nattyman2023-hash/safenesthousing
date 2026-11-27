'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './Icons';
import { BrandLockup } from './BrandLogo';

const LINKS: [string, string][] = [['About', '/about'], ['Services', '/services'], ['Properties', '/properties'], ['News', '/news'], ['Contact', '/contact']];

export function PublicHeader() {
  const pathname = usePathname();
  // The menu is open only for the path it was opened on, so any navigation closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenPath(null); };
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.documentElement.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
    <div className="container header-inner">
      <BrandLockup href="/" priority />
      <nav className={`site-nav ${open ? 'is-open' : ''}`} id="site-nav" aria-label="Main navigation">
        {LINKS.map(([label, href]) => <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} onClick={() => setOpenPath(null)}>{label}</Link>)}
        <Link className="button button-primary button-small" href="/referrals" onClick={() => setOpenPath(null)}>Make a referral <Icon name="arrow" size={15} /></Link>
      </nav>
      <button className="icon-button menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-controls="site-nav" aria-expanded={open} onClick={() => setOpenPath(open ? null : pathname)}><Icon name={open ? 'close' : 'menu'} /></button>
    </div>
  </header>;
}

/**
 * Quick exit: someone reading about domestic-abuse support may be watched. One click (or three
 * presses of Escape) replaces this page with a neutral site using location.replace, so the Back
 * button does not return here.
 */
export function QuickExit() {
  const [hint, setHint] = useState(false);
  useEffect(() => {
    let presses: number[] = [];
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const now = Date.now();
      presses = [...presses.filter((time) => now - time < 1500), now];
      if (presses.length >= 3) leave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return <>
    {hint && <div className="quick-exit-hint" role="note">Leaves this site straight away and opens BBC Weather. You can also press <strong>Esc</strong> three times.</div>}
    <button type="button" className="quick-exit" onClick={leave} onMouseEnter={() => setHint(true)} onMouseLeave={() => setHint(false)} onFocus={() => setHint(true)} onBlur={() => setHint(false)} aria-label="Quick exit: leave this site now">
      <Icon name="logout" size={17} /> Quick exit <kbd aria-hidden="true">Esc ×3</kbd>
    </button>
  </>;
}

function leave() {
  try { document.title = 'Weather'; document.body.style.visibility = 'hidden'; } catch { /* still leave */ }
  window.location.replace('https://www.bbc.co.uk/weather');
}
