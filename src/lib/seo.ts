import type { Metadata } from 'next';
import { ORGANISATION } from './organisation';

/**
 * Search-engine metadata for public pages. Every public page builds its metadata here so each one
 * gets its own canonical URL, complete Open Graph/Twitter tags and consistent structured data.
 *
 * Next.js replaces (rather than merges) nested metadata objects such as `openGraph` and
 * `alternates`, so a page that sets only `openGraph.images` silently loses the site name, locale
 * and URL. Building the full objects here avoids that.
 */
export const SITE_URL = (process.env.APP_URL ?? 'https://safenesthousing.org.uk').replace(/\/+$/, '');
export const SITE_NAME = ORGANISATION.tradingName;
export const DEFAULT_DESCRIPTION = 'A safe place to land. Safe Nest provides supported accommodation in Leeds: welcoming homes and practical housing support for people moving towards safety, stability, and independence.';
/** The area Safe Nest houses and supports people in. */
export const AREA_SERVED = { '@type': 'City', name: 'Leeds', containedInPlace: { '@type': 'AdministrativeArea', name: 'West Yorkshire' } };
export const DEFAULT_IMAGE = { url: '/images/safe-nest-featured.jpg', width: 1918, height: 854, alt: 'A welcoming residential street with neighbours and local support' };
export const ORGANISATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL for a site path. The home page is the bare origin; other paths never end in a slash. */
export function absoluteUrl(path = '/') {
  if (/^https?:\/\//.test(path)) return path;
  const clean = `/${path.replace(/^\/+/, '')}`.replace(/\/+$/, '');
  return clean ? `${SITE_URL}${clean}` : `${SITE_URL}/`;
}

type PageImage = { src: string; alt: string };

export function pageMetadata({ title, description, path, image, type = 'website', publishedTime, modifiedTime, noIndex = false, absoluteTitle = false }: {
  title: string;
  description: string;
  path: string;
  image?: PageImage;
  type?: 'website' | 'article';
  publishedTime?: Date | null;
  modifiedTime?: Date | null;
  noIndex?: boolean;
  /** Use the title as-is instead of applying the "· Safe Nest" template (the home page). */
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const images = image ? [{ url: image.src, alt: image.alt }] : [DEFAULT_IMAGE];
  const socialTitle = absoluteTitle ? title : `${title} · Safe Nest`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: 'en_GB',
      siteName: SITE_NAME,
      url,
      title: socialTitle,
      description,
      images,
      ...(type === 'article' && publishedTime ? { publishedTime: publishedTime.toISOString() } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime: modifiedTime.toISOString() } : {})
    },
    twitter: { card: 'summary_large_image', title: socialTitle, description, images: images.map((item) => item.url) },
    ...(noIndex ? { robots: { index: false, follow: true } } : {})
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: absoluteUrl(crumb.path) }))
  };
}

/** Site-wide graph: the organisation (with its statutory identity) and the website itself. */
export function siteSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NGO',
        '@id': ORGANISATION_ID,
        name: SITE_NAME,
        alternateName: 'Safe Nest',
        legalName: ORGANISATION.legalName,
        url: `${SITE_URL}/`,
        email: ORGANISATION.email,
        telephone: '+44 113 460 1358',
        description: 'A Leeds community interest company providing supported accommodation: welcoming homes and practical, person-led support for people moving towards safety, stability, and independence.',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/safe-nest-logo.png` },
        image: absoluteUrl(DEFAULT_IMAGE.url),
        areaServed: AREA_SERVED,
        identifier: { '@type': 'PropertyValue', propertyID: 'Companies House company number', value: ORGANISATION.companyNumber },
        address: { '@type': 'PostalAddress', ...ORGANISATION.postalAddress },
        contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', telephone: '+44 113 460 1358', email: ORGANISATION.email, areaServed: 'GB', availableLanguage: 'en-GB' }]
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: 'en-GB',
        publisher: { '@id': ORGANISATION_ID }
      }
    ]
  };
}

/** A typed web page node, linked to the site graph. */
export function webPageSchema({ type = 'WebPage', name, description, path }: { type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'FAQPage'; name: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: 'en-GB',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANISATION_ID }
  };
}
