import type { Metadata } from 'next';
import { getFeaturedVisual, PublicPageHero } from '@/components/PublicUI';
import { pageMetadata } from '@/lib/seo';

const featuredImage = getFeaturedVisual('safeguarding');

const PAGE = { title: "Safeguarding", description: "How Safe Nest responds to safeguarding concerns and helps people speak safely. In immediate danger, call 999.", path: '/safeguarding' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default function SafeguardingPage() {
  return <main>
    <PublicPageHero breadcrumbs={[{ name: "Safeguarding", path: '/safeguarding' }]} eyebrow="Safety first" title="Safeguarding" intro="We take concerns seriously and make space for people to speak safely." image={featuredImage} />
    <section className="section"><div className="container prose" style={{ maxWidth: 780 }}><h2>If someone is in immediate danger</h2><p>Call 999. This website and the referral form are not emergency services.</p><h2>Confidential support</h2><p>For confidential domestic-abuse support, call the free 24/7 National Domestic Abuse Helpline on 0808 2000 247. If it is not safe to leave a message, tell us the safest way to communicate.</p><h2>How we work</h2><p>Safeguarding decisions are made by trained staff under organisational policy. Restricted records have need-to-know access and important viewing and changes are audited.</p></div></section>
  </main>;
}
