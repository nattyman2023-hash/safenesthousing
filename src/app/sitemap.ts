import type { MetadataRoute } from 'next';
import { getServices, getPublicProperties, getPublishedNews } from '@/lib/data';
import { absoluteUrl } from '@/lib/seo';

// Built per request so new services, homes and stories published in the CRM appear immediately.
export const dynamic = 'force-dynamic';

const STATIC_PAGES: { path: string; changeFrequency: 'weekly' | 'monthly' | 'yearly'; priority: number }[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/services', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/referrals', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/properties', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/news', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/safeguarding', changeFrequency: 'yearly', priority: 0.5 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/cookies', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/accessibility', changeFrequency: 'yearly', priority: 0.3 }
];

const updated = (row: object) => ('updatedAt' in row && row.updatedAt instanceof Date ? row.updatedAt : undefined);

/** Public, indexable pages only: no CRM, staff, API or per-person confirmation URLs. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, properties, news] = await Promise.all([getServices(), getPublicProperties(), getPublishedNews()]);
  return [
    ...STATIC_PAGES.map((page) => ({ url: absoluteUrl(page.path), changeFrequency: page.changeFrequency, priority: page.priority })),
    ...services.map((service) => ({ url: absoluteUrl(`/services/${service.slug}`), lastModified: updated(service), changeFrequency: 'monthly' as const, priority: 0.9 })),
    ...properties.map((property) => ({ url: absoluteUrl(`/properties/${property.slug}`), lastModified: property.updatedAt, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...news.map((post) => ({ url: absoluteUrl(`/news/${post.slug}`), lastModified: post.updatedAt ?? post.publishedAt ?? undefined, changeFrequency: 'monthly' as const, priority: 0.6 }))
  ];
}
