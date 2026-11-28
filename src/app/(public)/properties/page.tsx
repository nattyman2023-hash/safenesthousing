import type { Metadata } from 'next';
import { getPublicProperties } from '@/lib/data';
import { getFeaturedVisual, PropertyCard, PublicPageHero } from '@/components/PublicUI';
import { pageMetadata, webPageSchema } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';

const featuredImage = getFeaturedVisual('properties');

const PAGE = { title: "Our properties", description: "Neighbourhood-level information about Safe Nest supported homes. Exact refuge addresses are never published.", path: '/properties' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default async function PropertiesPage() {
  const properties = await getPublicProperties();
  return <main>
    <JsonLd data={webPageSchema({ type: 'CollectionPage', name: PAGE.title, description: PAGE.description, path: PAGE.path })} />
    <PublicPageHero breadcrumbs={[{ name: "Properties", path: '/properties' }]} eyebrow="Accommodation" title="Our properties" intro="We share locations at neighbourhood level. Exact addresses of refuge accommodation are never published; full details are shared with referrers after assessment." image={featuredImage} />
    <section className="section"><div className="container">{properties.length ? <div className="property-grid">{properties.map((property) => <PropertyCard key={property.slug} property={property} />)}</div> : <div className="empty-state"><h3>Property details are not published yet</h3><p>We only publish a home once it has been added and approved by our team. Please contact us to discuss current availability and referrals.</p></div>}</div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
