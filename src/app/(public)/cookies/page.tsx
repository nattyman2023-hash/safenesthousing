import type { Metadata } from 'next';
import Link from 'next/link';
import { getFeaturedVisual, PublicPageHero } from '@/components/PublicUI';
import { CookieSettingsButton } from '@/components/CookieConsent';
import { pageMetadata } from '@/lib/seo';

const featuredImage = getFeaturedVisual('cookies');

const PAGE = { title: "Cookies", description: "How Safe Nest uses cookies, what each one does, and how to change your choices.", path: '/cookies' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default function CookiesPage() {
  return <main>
    <PublicPageHero breadcrumbs={[{ name: "Cookies", path: '/cookies' }]} eyebrow="Your choices" crumb="Cookies" title="Cookies and your privacy" intro="We keep cookies to the minimum this service needs, and nothing optional runs without your permission." image={featuredImage} />
    <section className="section"><div className="container prose prose-narrow">
      <h2>Your choices</h2>
      <p>When you first visit, we ask whether you are happy for us to use optional cookies. Accepting and rejecting are equally easy, optional cookies stay off until you switch them on, and you can change your mind at any time.</p>
      <p><CookieSettingsButton className="button button-secondary button-small">Change my cookie settings</CookieSettingsButton></p>

      <h2>Strictly necessary</h2>
      <p>These make the site work and keep it secure. The law allows them without consent, but we still tell you about them.</p>
      <div className="table-scroll"><table className="cookie-table"><thead><tr><th>Name</th><th>Purpose</th><th>Lasts</th></tr></thead><tbody>
        <tr><td><code>sn_consent</code></td><td>Remembers your cookie choices so we do not ask on every page. It holds only your choices and the date you made them.</td><td>6 months</td></tr>
        <tr><td><code>safe_nest_session</code></td><td>Keeps authorised staff signed in to the staff workspace. It is secure and httpOnly, so page scripts cannot read it. Not set for public visitors.</td><td>8 hours</td></tr>
      </tbody></table></div>
      <p>In the staff workspace only, a staff member&apos;s chosen theme and sidebar layout are remembered on their own device when they change them. Nothing is stored for public visitors.</p>

      <h2>Preferences and analytics</h2>
      <p>We do not currently use any preference or analytics cookies, and no third-party tracking, advertising, or social media cookies are used on this site. Our fonts are served from our own website, so loading a page does not share your details with a font provider.</p>
      <p>If we add optional features in future, they will be listed here and will only run if you have switched on the matching category in your cookie settings.</p>

      <h2>More information</h2>
      <p>Our <Link href="/privacy">privacy notice</Link> explains how we handle personal information and your rights. You can also find independent guidance on cookies from the Information Commissioner&apos;s Office at <a href="https://ico.org.uk/for-the-public/online/cookies/" rel="noopener" target="_blank">ico.org.uk</a>.</p>
    </div></section>
  </main>;
}
