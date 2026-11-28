import type { Metadata } from 'next';
import { getPublicSelectableServices } from '@/lib/service-catalogue';
import { getFeaturedVisual, PublicPageHero, SectionHeading } from '@/components/PublicUI';
import { WHO_WE_SUPPORT } from '@/lib/public-content';
import { ReferralForm } from '@/components/ReferralForm';
import { pageMetadata } from '@/lib/seo';

const featuredImage = getFeaturedVisual('referrals');

const PAGE = { title: "Make a referral", description: "Refer to Safe Nest supported accommodation in Leeds. We support adults with mental health needs, survivors of domestic abuse and trafficking, refugees, people experiencing homelessness, prison and care leavers, and more.", path: '/referrals' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default async function ReferralsPage() {
  // Same rule as POST /api/referrals: only a published service can accept a referral,
  // so the menu never offers an option the endpoint would reject.
  const services = await getPublicSelectableServices();
  return <main>
    <PublicPageHero breadcrumbs={[{ name: "Make a referral", path: '/referrals' }]} eyebrow="Make a referral" title="Supported accommodation for adults who need a safe place to start again." intro="We support adults in Leeds facing a wide range of challenges. If the person you are referring is in one of the groups below, use this form. We acknowledge every referral within seven days. For immediate danger, call 999." image={featuredImage} />
    <section className="section who-we-support" aria-label="Who we support"><div className="container">
      <SectionHeading eyebrow="Who we support" title="Who you can refer to us" intro="Our supported accommodation is for adults, including:" />
      <ul className="support-groups">{WHO_WE_SUPPORT.map((group) => <li key={group}>{group}</li>)}</ul>
      <p className="support-groups-note">Not sure whether someone is a good fit? Call us on <a href="tel:01134601358">0113 460 1358</a> and we will talk it through. If we are not the right service, we will help you find one.</p>
    </div></section>
    <section className="section"><div className="container" style={{ maxWidth: 900 }}>{services.length === 0 && <div className="info-card" style={{ marginBottom: 24 }}><h3>Online referrals are temporarily unavailable</h3><p>We cannot accept new referrals through this form right now. Please call <strong>0113 460 1358</strong> or use the <a className="text-link" href="/contact">contact page</a> and we will respond by the safest route. If you are in immediate danger, call 999.</p></div>}<ReferralForm services={services} /></div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
