import Image from 'next/image';
import Link from 'next/link';
import { getPublicProperties, getServices, getSiteSettings } from '@/lib/data';
import { getServiceEditorial } from '@/lib/service-content';
import { ButtonLink, CtaPanel, FaqList, getFeaturedVisual, getServiceVisual, PropertyCard, SectionHeading, ServiceCard, StatsBand, UrgentHelp } from '@/components/PublicUI';
import { Icon } from '@/components/Icons';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { DEFAULT_DESCRIPTION, pageMetadata, webPageSchema } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({ title: 'Safe Nest Housing & Support | Supported accommodation in Leeds', description: DEFAULT_DESCRIPTION, path: '/', absoluteTitle: true });

const FAQS = [
  { question: 'Who can make a referral?', text: "Referrals can come from local authorities, housing teams, health and care partners, voluntary organisations, family members, or from the person themselves. You do not need to be a professional.", answer: <p>Referrals can come from local authorities, housing teams, health and care partners, voluntary organisations, family members, or from the person themselves. You do not need to be a professional.</p> },
  { question: 'What happens after I submit a referral?', text: "You get a reference number straight away. A member of our team acknowledges every referral within seven days, talks through the situation, and agrees a next step with you, whether that is a Safe Nest home, a waitlist, or a trusted signpost.", answer: <p>You get a reference number straight away. A member of our team acknowledges every referral within seven days, talks through the situation, and agrees a next step with you, whether that is a Safe Nest home, a waitlist, or a trusted signpost.</p> },
  { question: 'Can I refer someone without sharing their name?', text: "Yes. For domestic-abuse referrals you can use initials or an identifier you have agreed with the person, and tick the anonymous referral option. Share only what is safe.", answer: <p>Yes. For domestic-abuse referrals you can use initials or an identifier you have agreed with the person, and tick the anonymous referral option. Share only what is safe.</p> },
  { question: 'Is the information kept confidential?', text: "Referral details are held securely and only used to assess the referral. We never publish the addresses of our homes, and access to records is restricted and logged. Our privacy notice explains your rights.", answer: <p>Referral details are held securely and only used to assess the referral. We never publish the addresses of our homes, and access to records is restricted and logged. Our <Link href="/privacy">privacy notice</Link> explains your rights.</p> },
  { question: 'What if someone is in danger right now?', text: "Call 999. The referral form is not monitored as an emergency service. For confidential domestic-abuse support, call the free 24/7 National Domestic Abuse Helpline on 0808 2000 247.", answer: <p>Call <strong>999</strong>. The referral form is not monitored as an emergency service. For confidential domestic-abuse support, call the free 24/7 National Domestic Abuse Helpline on <strong>0808 2000 247</strong>.</p> }
];

export default async function HomePage() {
  const [services, properties, settings] = await Promise.all([getServices(), getPublicProperties(), getSiteSettings()]);
  const featuredImage = getFeaturedVisual('home');
  const primaryService = services[0];
  const editorial = primaryService ? getServiceEditorial(primaryService.slug) : undefined;
  return <main>
    <JsonLd data={[webPageSchema({ name: 'Safe Nest Housing & Support', description: DEFAULT_DESCRIPTION, path: '/' }), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.text } })) }]} />
    <section className="hero-modern">
      <div className="container hero-modern-grid">
        <div>
          <p className="eyebrow">Housing first · Judgement never</p>
          <h1>{settings['homepage.headline'] ?? 'A safe place to land. The support to move on.'}</h1>
          <p className="hero-copy">Safe Nest provides welcoming homes and practical, person-led support for people moving towards safety, stability, and independence.</p>
          <div className="hero-actions"><ButtonLink href="/referrals">Make a referral <Icon name="arrow" size={16} /></ButtonLink><ButtonLink href="/services" secondary>How we support people</ButtonLink></div>
          <ul className="trust-row" aria-label="What to expect">
            <li><Icon name="clock" size={17} /> Acknowledged within 7 days</li>
            <li><Icon name="lock" size={17} /> Confidential and secure</li>
            <li><Icon name="shield" size={17} /> Anonymous domestic-abuse route</li>
          </ul>
        </div>
        <div className="hero-visual">
          <div className="hero-photo"><Image src={featuredImage.src} alt={featuredImage.alt} fill priority sizes="(max-width: 1000px) 100vw, 46vw" /></div>
          <div className="hero-float hero-float-a"><span className="hero-float-icon"><Icon name="home" size={20} /></span><div><strong>A home first</strong><span>with support around you</span></div></div>
          <div className="hero-float hero-float-b"><span className="hero-float-icon"><Icon name="heart" size={20} /></span><div><strong>Person-led</strong><span>a named worker, your goals</span></div></div>
          <span className="hero-ornament" aria-hidden="true" />
        </div>
      </div>
    </section>
    <StatsBand settings={settings} overlap />

    {services.length > 0 && <section className="section"><div className="container">
      {services.length === 1 && primaryService
        ? <>
          <SectionHeading eyebrow="What we offer" title="Support that starts with a home." intro="The right home can change what feels possible. Our support is designed around the person, not a label." />
          <article className="service-feature reveal">
            <div className="service-feature-photo"><Image src={getServiceVisual(primaryService.slug).src} alt={getServiceVisual(primaryService.slug).alt} fill sizes="(max-width: 1000px) 100vw, 55vw" /></div>
            <div className="service-feature-body">
              <p className="eyebrow">Our service</p>
              <h3>{primaryService.title}</h3>
              <p>{editorial?.intro ?? primaryService.summary}</p>
              {editorial && <ul className="check-list">{editorial.supportIncludes.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>}
              <div className="hero-actions"><ButtonLink href={`/services/${primaryService.slug}`}>Explore the service <Icon name="arrow" size={15} /></ButtonLink></div>
            </div>
          </article>
        </>
        : <>
          <div className="section-heading-row"><SectionHeading eyebrow="How we help" title="Support that starts with a home." intro="The right home can change what feels possible. Our support is designed around the person, not a label." /><ButtonLink href="/services" secondary>All services <Icon name="arrow" size={15} /></ButtonLink></div>
          <div className="service-grid">{services.slice(0, 6).map((service, index) => <div className="reveal" key={service.slug}><ServiceCard service={service} index={index} /></div>)}</div>
        </>}
    </div></section>}

    <section className="section section-tint"><div className="container">
      <SectionHeading eyebrow="A clear next step" title="A referral should feel straightforward." intro="Whether you are a professional, a family member, or someone looking for support for yourself, we will meet you where you are." align="center" />
      <div className="process-grid">
        <div className="process-step reveal"><h3>Tell us what is happening</h3><p>Share only what you know. The referral form guides you through the essentials, step by step, with a safe route for anonymous domestic-abuse referrals.</p><span className="process-step-meta">About 10 minutes</span></div>
        <div className="process-step reveal"><h3>We listen and assess</h3><p>A member of our team acknowledges the referral, understands the situation, and talks through the options with you.</p><span className="process-step-meta">Within 7 days</span></div>
        <div className="process-step reveal"><h3>We make a plan together</h3><p>Whether that means a Safe Nest home, a waitlist, or a trusted signpost, you will know what happens next.</p><span className="process-step-meta">Clear next steps</span></div>
      </div>
      <div style={{ marginTop: 40, textAlign: 'center' }}><ButtonLink href="/referrals">Start a referral <Icon name="arrow" size={15} /></ButtonLink></div>
    </div></section>

    <section className="quote-section quote-featured"><Image className="quote-featured-image" src="/images/new-kitchen-support.jpg" alt="" fill sizes="100vw" /><div className="quote-featured-overlay" aria-hidden="true" /><div className="container"><div className="quote-layout reveal"><div className="quote-mark" aria-hidden="true">&ldquo;</div><figure style={{ margin: 0 }}><blockquote className="quote-text" style={{ margin: '0 0 26px' }}>For the first time in a long time, I could close the door and feel like I was safe.</blockquote><figcaption className="quote-credit">Resident, shared with permission</figcaption></figure></div></div></section>

    {properties.length > 0 && <section className="section"><div className="container"><div className="section-heading-row"><SectionHeading eyebrow="Our homes" title="A place that feels like yours." intro="We share locations at neighbourhood level. Exact refuge addresses are never published; full details are shared with referrers after assessment." /><ButtonLink href="/properties" secondary>View all homes <Icon name="arrow" size={15} /></ButtonLink></div><div className="property-grid">{properties.slice(0, 3).map((property) => <div className="reveal" key={property.slug}><PropertyCard property={property} /></div>)}</div></div></section>}

    <section className={`section${properties.length > 0 ? ' section-tint' : ''}`}><div className="container faq-layout">
      <SectionHeading eyebrow="Questions" title="Good to know before you start." intro="If your question is not here, our team is happy to talk it through before you make a referral." />
      <FaqList items={FAQS} />
    </div></section>

    <CtaPanel title="Ready to take the next step?" intro="Make a referral online in about ten minutes, or get in touch first if you would like to talk it through." />
    <div style={{ height: 40 }} />
    <UrgentHelp />
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
