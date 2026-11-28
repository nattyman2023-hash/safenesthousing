import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicPropertyBySlug } from '@/lib/data';
import { ButtonLink, getPropertyPageVisual, PropertyPhoto, PublicPageHero } from '@/components/PublicUI';
import { Icon } from '@/components/Icons';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const property = await getPublicPropertyBySlug(params.slug);
  if (!property) return { title: 'Property not found', robots: { index: false } };
  const visual = getPropertyPageVisual(property.slug, property.serviceType);
  return pageMetadata({ title: `${property.publicName} - ${property.neighbourhood}`, description: property.publicSummary, path: `/properties/${property.slug}`, image: visual });
}

export default async function PropertyDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const property = await getPublicPropertyBySlug(params.slug);
  if (!property) notFound();
  const featuredImage = getPropertyPageVisual(property.slug, property.serviceType);

  return <main>
    <PublicPageHero breadcrumbs={[{ name: 'Properties', path: '/properties' }, { name: property.publicName, path: `/properties/${property.slug}` }]} eyebrow={property.serviceType} title={`${property.publicName} - ${property.neighbourhood}`} intro={property.publicSummary} image={featuredImage} />
    <section className="section"><div className="container content-grid"><div><PropertyPhoto serviceType={property.serviceType} detail /><h2>A place to feel settled</h2><p className="muted">This home is part of our {property.serviceType.toLowerCase()} service. We will talk with you about suitability, availability, and what support would feel useful.</p></div><div className="info-card"><h3>At a glance</h3><ul>{property.facilities?.map((item) => <li key={item}>{item}</li>)}</ul><h3 style={{ marginTop: 24 }}>Eligibility</h3><p>{property.eligibility}</p><h3>Availability</h3><p>{property.publicVacancyState}</p><ButtonLink href="/referrals">Enquire about this home <Icon name="arrow" size={15} /></ButtonLink></div></div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
