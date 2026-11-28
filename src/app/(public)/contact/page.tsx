import { ORGANISATION } from '@/lib/organisation';
import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { getFeaturedVisual, PublicPageHero } from '@/components/PublicUI';
import { pageMetadata, webPageSchema } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';

const featuredImage = getFeaturedVisual('contact');

const PAGE = { title: "Contact us", description: "Contact Safe Nest Housing & Support on 0113 460 1358 or contact@safenesthousing.org.uk about supported accommodation, referrals or partnerships.", path: '/contact' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default function ContactPage() {
  return <main>
    <JsonLd data={webPageSchema({ type: 'ContactPage', name: PAGE.title, description: PAGE.description, path: PAGE.path })} />
    <PublicPageHero breadcrumbs={[{ name: "Contact", path: '/contact' }]} eyebrow="Contact" title="Talk to us" intro="We are happy to answer questions about our services, properties, referrals, and partnerships." image={featuredImage} imagePosition="72% 35%" />
    <section className="section"><div className="container form-layout"><div className="form-sidebar"><h2>There is a way in.</h2><p>If you are unsure where to start, send a message and we will help you find the right next step.</p><div className="contact-list"><div className="contact-row"><strong>General</strong><span>contact@safenesthousing.org.uk<br />0113 460 1358 - Mon-Fri, 9-5</span></div><div className="contact-row"><strong>Referrals</strong><span>Use our <a href="/referrals" style={{ color: 'var(--teal-700)', textDecoration: 'underline' }}>referral form</a>.</span></div><div className="contact-row"><strong>Urgent - 24/7</strong><span style={{ color: 'var(--danger)' }}><strong>0808 2000 247</strong><br />National Domestic Abuse Helpline (free, 24/7). In immediate danger, call 999.</span></div><div className="contact-row"><strong>Registered office</strong><span>{ORGANISATION.legalName}<br />{ORGANISATION.registeredOffice.map((line) => <span key={line} style={{ display: 'block' }}>{line}</span>)}</span></div></div></div><ContactForm /></div></section>
  </main>;
}
