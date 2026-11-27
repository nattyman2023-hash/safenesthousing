import Image from 'next/image';
import Link from 'next/link';
import { BrandLockup, BrandLogo } from './BrandLogo';

/** Shared frame for the staff sign-in, forgot-password and reset-password pages. */
export function AuthLayout({ panelTitle, panelText, quote, title, intro, children }: { panelTitle: string; panelText: string; quote?: string; title: string; intro: string; children: React.ReactNode }) {
  return <div className="auth-page">
    <section className="auth-panel">
      <Image className="auth-panel-image" src="/images/calm-home-library.jpg" alt="" fill priority sizes="(max-width: 740px) 0px, 52vw" />
      <div className="auth-panel-top"><BrandLockup onDark subtitle="Staff workspace" /></div>
      <div className="auth-panel-inner"><h1>{panelTitle}</h1><p>{panelText}</p>{quote && <p className="auth-quote">{quote}</p>}</div>
    </section>
    <section className="auth-form-wrap">
      <div className="auth-form">
        <Link href="/" aria-label="Safe Nest home" className="brand-logo-link"><BrandLogo className="brand-logo-auth" priority /></Link>
        <h2>{title}</h2>
        <p>{intro}</p>
        {children}
        <p className="auth-footnote">Access is logged. If this is not your account, close this window.</p>
      </div>
    </section>
  </div>;
}
