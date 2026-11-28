import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './globals.css';
import { DEFAULT_DESCRIPTION, DEFAULT_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';

// Site-wide defaults only. Canonical URLs are set per page (see src/lib/seo.ts): a canonical here
// would be inherited by every page and tell search engines they are all copies of the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: '%s · Safe Nest' },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: true, email: true, address: false },
  openGraph: { type: 'website', locale: 'en_GB', siteName: SITE_NAME, title: SITE_NAME, description: DEFAULT_DESCRIPTION, images: [DEFAULT_IMAGE] },
  twitter: { card: 'summary_large_image', title: SITE_NAME, description: DEFAULT_DESCRIPTION, images: [DEFAULT_IMAGE.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  // Optional HTML-tag verification for Google Search Console (DNS verification needs no code).
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {})
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f1b2d'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-GB" data-scroll-behavior="smooth">
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      {children}
    </body>
  </html>;
}
