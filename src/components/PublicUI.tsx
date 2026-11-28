import Link from 'next/link';
import Image from 'next/image';
import { Icon } from './Icons';
import { getServiceEditorial } from '@/lib/service-content';
import { JsonLd } from './JsonLd';
import { breadcrumbSchema, type Crumb } from '@/lib/seo';
import { publicMetrics } from '@/lib/public-content';

type PropertyVisual = { src: string; alt: string };

const featuredVisuals: Record<string, PropertyVisual> = {
  home: { src: '/images/safe-nest-featured.jpg', alt: 'A welcoming residential neighbourhood with warm homes and shared paths' },
  about: { src: '/images/new-community-support.jpg', alt: 'Neighbours talking together in a welcoming community space' },
  accessibility: { src: '/images/support-conversation.jpg', alt: 'Two people having a calm, attentive support conversation' },
  contact: { src: '/images/new-kitchen-support.jpg', alt: 'Two people talking together in a welcoming kitchen' },
  cookies: { src: '/images/calm-home-library.jpg', alt: 'A calm, welcoming home interior with books and natural light' },
  news: { src: '/images/new-community-garden.jpg', alt: 'A cared-for community garden beside neighbourhood homes' },
  privacy: { src: '/images/new-listening-support.jpg', alt: 'A person taking part in a calm support conversation' },
  properties: { src: '/images/neighbourhood-at-dusk.jpg', alt: 'A neighbourhood of homes and gardens at dusk' },
  referrals: { src: '/images/keys-new-home.png', alt: 'A new set of keys being passed into a waiting hand' },
  safeguarding: { src: '/images/winter-neighbourhood.jpg', alt: 'A warmly lit residential street on a winter evening' },
  services: { src: '/images/new-community-playground.jpg', alt: 'Children and neighbours sharing a welcoming community space' },
  'service-supported-accommodation': { src: '/images/unpacking-home.png', alt: 'A person making a new home feel settled while unpacking' },
  'service-homelessness-support': { src: '/images/hero-family-home.png', alt: 'A family walking together towards a welcoming home' },
  'service-care-leavers': { src: '/images/new-young-person-room.jpg', alt: 'A young person settling into a warm, private room' },
  'service-domestic-abuse': { src: '/images/new-family-rest.jpg', alt: 'A parent resting with a baby in a calm home setting' },
  'service-mental-health': { src: '/images/home-garden.jpg', alt: 'A quiet, cared-for garden offering space to pause' },
  'service-refugee-move-on': { src: '/images/new-community-street.jpg', alt: 'A welcoming residential street with neighbours and local support' }
};

const defaultPropertyVisual: PropertyVisual = featuredVisuals.properties;

const propertyPageVisuals: Record<string, PropertyVisual> = {
  'willow-house': { src: '/images/new-family-rest.jpg', alt: 'A parent and baby resting safely in a calm home setting' },
  'harbour-court': { src: '/images/new-young-person-room.jpg', alt: 'A young person settling into a warm, private room' },
  'fenwick-road': { src: '/images/home-garden.jpg', alt: 'A quiet garden offering space to pause and recover' },
  'alder-terrace': { src: '/images/hero-family-home.png', alt: 'A family walking together towards a welcoming home' },
  'linden-place': { src: '/images/new-community-street.jpg', alt: 'A welcoming residential street with neighbours and local support' }
};

const newsPageVisuals: Record<string, PropertyVisual> = {
  'new-houses-westgate': { src: '/images/new-community-street.jpg', alt: 'Neighbours sharing a welcoming residential street' },
  'leahs-year-at-willow-house': { src: '/images/new-family-rest.jpg', alt: 'A parent and baby resting safely in a calm home setting' },
  'outcomes-report-2025-26': { src: '/images/new-community-support.jpg', alt: 'People talking together in a welcoming community space' },
  'volunteer-gardeners-wanted': { src: '/images/home-garden.jpg', alt: 'A cared-for garden beside neighbourhood homes' },
  'renters-rights-explainer': { src: '/images/new-kitchen-support.jpg', alt: 'Two people talking together around a kitchen table' }
};

export function getFeaturedVisual(pageKey: string): PropertyVisual {
  return featuredVisuals[pageKey] ?? featuredVisuals.home;
}

export function getPropertyPageVisual(slug: string, serviceType?: string): PropertyVisual {
  return propertyPageVisuals[slug] ?? getPropertyVisual(serviceType);
}

export function getNewsVisual(slug: string): PropertyVisual {
  return newsPageVisuals[slug] ?? featuredVisuals.news;
}

export function getPropertyVisual(serviceType?: string): PropertyVisual {
  const type = serviceType?.toLowerCase() ?? '';
  if (type.includes('domestic abuse')) return { src: '/images/new-family-rest.jpg', alt: 'A parent resting with a baby in a calm home setting' };
  if (type.includes('young people') || type.includes('care leaver')) return { src: '/images/new-young-person-room.jpg', alt: 'A young person settling into a warm, private room' };
  if (type.includes('mental health')) return { src: '/images/new-listening-support.jpg', alt: 'A person taking part in a calm support conversation' };
  if (type.includes('homelessness')) return { src: '/images/new-community-support.jpg', alt: 'Two people talking together in a leafy neighbourhood' };
  if (type.includes('refugee')) return { src: '/images/new-kitchen-support.jpg', alt: 'Two people talking together in a welcoming kitchen' };
  return defaultPropertyVisual;
}

export function getServiceVisual(slug?: string): PropertyVisual {
  const type = slug?.toLowerCase() ?? '';
  const serviceKey = Object.keys(featuredVisuals).find((key) => key === `service-${type}`);
  if (serviceKey) return featuredVisuals[serviceKey];
  return defaultPropertyVisual;
}

/**
 * Inner-page hero: a calm, light header with breadcrumbs and the page image in a soft rounded
 * frame, instead of white text over a darkened photo.
 */
export function PublicPageHero({ eyebrow, title, intro, image, imagePosition = 'center 38%', crumb, breadcrumbs, children }: { eyebrow: string; title: string; intro: string; image: PropertyVisual; imagePosition?: string; crumb?: string; /** Trail after Home; the last item is this page. Also emitted as BreadcrumbList structured data. */ breadcrumbs?: Crumb[]; children?: React.ReactNode }) {
  const trail = breadcrumbs ?? [];
  return <section className="page-hero">
    <div className="container page-hero-split">
      <div>
        <ol className="breadcrumbs" aria-label="Breadcrumb"><li><Link href="/">Home</Link></li>{trail.length ? trail.map((item, index) => index === trail.length - 1 ? <li key={item.path} aria-current="page">{item.name}</li> : <li key={item.path}><Link href={item.path}>{item.name}</Link></li>) : <li aria-current="page">{crumb ?? eyebrow}</li>}</ol>
        {trail.length > 0 && <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, ...trail])} />}
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-hero-intro">{intro}</p>
        {children}
      </div>
      <div className="page-hero-photo"><Image src={image.src} alt={image.alt} fill priority sizes="(max-width: 1000px) 100vw, 45vw" style={{ objectPosition: imagePosition }} /></div>
    </div>
  </section>;
}

export function PropertyPhoto({ serviceType, detail = false }: { serviceType?: string; detail?: boolean }) {
  const visual = getPropertyVisual(serviceType);
  return <div className={`property-photo ${detail ? 'property-photo-detail' : ''}`}>
    <Image src={visual.src} alt={visual.alt} fill sizes={detail ? '(max-width: 1000px) 100vw, 55vw' : '(max-width: 740px) 100vw, (max-width: 1000px) 50vw, 33vw'} />
    <span className="property-photo-label" aria-hidden="true">Neighbourhood-level image</span>
  </div>;
}

export function SectionHeading({ eyebrow, title, intro, align = 'left' }: { eyebrow?: string; title: string; intro?: string; align?: 'left' | 'center' }) {
  return <div className={`section-heading align-${align}`}>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2>{intro && <p className="section-intro">{intro}</p>}</div>;
}

export function ButtonLink({ href, children, secondary = false, small = false }: { href: string; children: React.ReactNode; secondary?: boolean; small?: boolean }) {
  return <Link href={href} className={`button ${secondary ? 'button-secondary' : 'button-primary'} ${small ? 'button-small' : ''}`}>{children}</Link>;
}

export function ServiceCard({ service, index }: { service: { slug: string; title: string; summary: string; audience?: string }; index?: number }) {
  const visual = getServiceVisual(service.slug);
  const editorial = getServiceEditorial(service.slug);
  return <Link className="service-card service-card-image" href={`/services/${service.slug}`}><Image className="service-card-image-photo" src={visual.src} alt="" fill sizes="(max-width: 740px) 100vw, (max-width: 1000px) 50vw, 33vw" /><span className="service-card-image-overlay" aria-hidden="true" /><span className="service-card-image-content"><span className="service-number">{index === undefined ? 'Service' : String(index + 1).padStart(2, '0')}</span><h3>{service.title}</h3><p>{editorial?.summary ?? service.summary}</p><span className="text-link">Explore service <Icon name="arrow" size={15} /></span></span></Link>;
}

export function PropertyCard({ property }: { property: { slug: string; publicName: string; neighbourhood: string; serviceType: string; publicSummary: string; publicVacancyState: string; facilities?: string[] } }) {
  const vacancy = !property.publicVacancyState.toLowerCase().includes('full');
  return <article className="property-card"><PropertyPhoto serviceType={property.serviceType} /><div className="property-card-content"><div className="tag-row"><span className={`status-tag ${vacancy ? 'status-available' : 'status-neutral'}`}>{property.publicVacancyState}</span><span className="tag-outline">{property.serviceType}</span></div><h3>{property.publicName} <span>· {property.neighbourhood}</span></h3><p>{property.publicSummary}</p><ButtonLink href={`/properties/${property.slug}`} secondary small>{vacancy ? 'Enquire' : 'Join waitlist'} <Icon name="arrow" size={14} /></ButtonLink></div></article>;
}

/**
 * The public band only shows figures an editor has actually saved. Missing settings are omitted
 * instead of being replaced by marketing defaults, and no hard-coded operational claim (such as
 * "24/7") is displayed. With no saved metrics the band is not rendered at all.
 */
export function StatsBand({ settings, overlap = false }: { settings?: Record<string, string>; overlap?: boolean }) {
  const metrics = publicMetrics(settings);
  if (!metrics.length) return null;
  return <section className={`stats-band${overlap ? ' stats-overlap' : ''}`} aria-label="Safe Nest in numbers"><div className="container stats-grid">{metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div></section>;
}

export function UrgentHelp() {
  return <section className="urgent-band"><div className="container"><div className="urgent-inner"><div className="urgent-lead"><span className="urgent-icon"><Icon name="phone" size={24} /></span><div><p className="eyebrow">Need help now?</p><h2>If there is immediate danger, call 999.</h2><p>For confidential domestic abuse support, call the free, 24/7 National Domestic Abuse Helpline on <strong>0808 2000 247</strong>. You do not need to use the referral form.</p></div></div><ButtonLink href="/contact" secondary>Other ways to contact us <Icon name="arrow" size={15} /></ButtonLink></div></div></section>;
}

export function CtaPanel({ eyebrow = 'Start here', title, intro, primary = { href: '/referrals', label: 'Make a referral' }, secondary = { href: '/contact', label: 'Talk to us first' } }: { eyebrow?: string; title: string; intro: string; primary?: { href: string; label: string }; secondary?: { href: string; label: string } | null }) {
  return <section className="section-tight"><div className="container"><div className="cta-panel reveal"><div><p className="eyebrow" style={{ color: 'var(--teal-300)' }}>{eyebrow}</p><h2>{title}</h2><p>{intro}</p></div><div className="hero-actions"><Link className="button button-light" href={primary.href}>{primary.label} <Icon name="arrow" size={15} /></Link>{secondary && <Link className="button button-secondary" href={secondary.href}>{secondary.label}</Link>}</div></div></div></section>;
}

export type FaqEntry = { question: string; answer: React.ReactNode };

export function FaqList({ items }: { items: FaqEntry[] }) {
  return <div className="faq-list">{items.map((item, index) => <details className="faq-item" key={item.question} open={index === 0}><summary>{item.question}</summary><div>{item.answer}</div></details>)}</div>;
}

export function PublicFormField({ label, name, type = 'text', required = false, placeholder, children }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; children?: React.ReactNode }) {
  return <div className="form-field"><label htmlFor={name}>{label}{required && <span aria-hidden="true"> *</span>}</label>{children ?? <input id={name} name={name} type={type} placeholder={placeholder} required={required} />}</div>;
}
