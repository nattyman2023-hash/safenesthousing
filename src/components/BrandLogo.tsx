import Image from 'next/image';
import Link from 'next/link';

/** The full stacked logo (mark and words), cut out of its background so it sits on any surface. */
export function BrandLogo({ href, className = '', priority = false, onDark = false }: { href?: string; className?: string; priority?: boolean; onDark?: boolean }) {
  const logo = <Image src={onDark ? '/images/safe-nest-logo-transparent-light.png' : '/images/safe-nest-logo-transparent.png'} alt="Safe Nest Housing & Support" width={800} height={734} className={`brand-logo ${className}`} priority={priority} />;
  return href ? <Link href={href} className="brand-logo-link" aria-label="Safe Nest Housing & Support home">{logo}</Link> : logo;
}

/**
 * Horizontal lockup: the transparent house-and-nest mark beside the wordmark. Works on any
 * background; `onDark` swaps to the light mark and light text.
 */
export function BrandLockup({ href = '/', onDark = false, priority = false, subtitle = 'Housing & Support' }: { href?: string | null; onDark?: boolean; priority?: boolean; subtitle?: string }) {
  const content = <>
    <Image src={onDark ? '/images/safe-nest-mark-light.png' : '/images/safe-nest-mark.png'} alt="" width={274} height={256} priority={priority} />
    <span className="brand-lockup-text"><strong>Safe Nest</strong><small>{subtitle}</small></span>
  </>;
  const className = `brand-lockup${onDark ? ' on-dark' : ''}`;
  return href ? <Link href={href} className={className} aria-label="Safe Nest Housing & Support home">{content}</Link> : <span className={className}>{content}</span>;
}
