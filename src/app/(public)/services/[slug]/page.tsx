import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getServiceBySlug } from '@/lib/data';
import { getServiceEditorial } from '@/lib/service-content';
import { ButtonLink, getServiceVisual, PublicPageHero } from '@/components/PublicUI';
import { Icon } from '@/components/Icons';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl, AREA_SERVED, ORGANISATION_ID, pageMetadata } from '@/lib/seo';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const service = await getServiceBySlug(params.slug);
  if (!service) return { title: 'Service not found', robots: { index: false } };
  const visual = getServiceVisual(service.slug);
  return pageMetadata({ title: `${service.title} in Leeds`, description: `${service.summary} Safe Nest Housing & Support, Leeds.`, path: `/services/${service.slug}`, image: visual });
}

export default async function ServiceDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const service = await getServiceBySlug(params.slug);
  if (!service) notFound();
  const editorial = getServiceEditorial(service.slug);
  const referralRoutes = editorial?.referralRoutes ?? ('referralRoutes' in service ? service.referralRoutes : 'Referrals are welcome from professionals, partner organisations, and people contacting us directly.');
  const eligibility = editorial?.eligibility ?? ('eligibility' in service ? service.eligibility : 'We will talk with you about eligibility, safety, and availability.');
  const audience = editorial?.audience ?? ('audience' in service ? service.audience : 'People who need a safe place and practical support.');
  const intro = editorial?.intro ?? service.content;
  const supportIncludes = editorial?.supportIncludes ?? [];

  return <main>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', '@id': `${absoluteUrl(`/services/${service.slug}`)}#service`, name: service.title, serviceType: service.title, description: service.summary, url: absoluteUrl(`/services/${service.slug}`), image: absoluteUrl(getServiceVisual(service.slug).src), provider: { '@id': ORGANISATION_ID }, areaServed: AREA_SERVED, audience: { '@type': 'Audience', audienceType: audience }, availableChannel: { '@type': 'ServiceChannel', serviceUrl: absoluteUrl('/referrals'), servicePhone: { '@type': 'ContactPoint', telephone: '+44 113 460 1358' } } }} />
    <PublicPageHero breadcrumbs={[{ name: 'Services', path: '/services' }, { name: service.title, path: `/services/${service.slug}` }]} eyebrow="Our service" title={service.title} intro={service.summary} image={getServiceVisual(service.slug)} />
    <section className="section"><div className="container service-detail-grid"><article className="prose"><h2>What this service offers</h2><p>{intro}</p><h2>Support can include</h2><ul>{supportIncludes.map((item) => <li key={item}>{item}</li>)}</ul><h2>How support works</h2><p>{editorial?.howItWorks ?? 'We start with a conversation about what is happening now, what would make things safer, and what kind of support feels useful. From there we agree a practical next step.'}</p><h2>What progress can look like</h2><p>{editorial?.outcomes ?? 'We agree practical next steps with you and review them as your situation changes.'}</p><ButtonLink href="/referrals">Make a referral <Icon name="arrow" size={15} /></ButtonLink></article><aside className="info-card"><h3>Who it is for</h3><p>{audience}</p><h3>How to access it</h3><p>{referralRoutes}</p><h3>What we consider</h3><p>{eligibility}</p><h3>Our support model</h3><p>{editorial?.supportModel ?? 'Person-led support with planned reviews and clear safeguarding arrangements.'}</p></aside></div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
