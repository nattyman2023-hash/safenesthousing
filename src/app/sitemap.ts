import type { MetadataRoute } from 'next';
import { getServices, getPublicProperties, getPublishedNews } from '@/lib/data';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const [services, properties, news] = await Promise.all([getServices(), getPublicProperties(), getPublishedNews()]); const base = process.env.APP_URL ?? 'https://safenesthousing.org.uk'; return [{ url: base, changeFrequency: 'weekly', priority: 1 }, ...['about', 'services', 'properties', 'news', 'contact', 'referrals', 'privacy', 'cookies', 'accessibility', 'safeguarding'].map((path) => ({ url: `${base}/${path}`, changeFrequency: 'monthly' as const, priority: .6 })), ...services.map((service) => ({ url: `${base}/services/${service.slug}`, changeFrequency: 'monthly' as const, priority: .7 })), ...properties.map((property) => ({ url: `${base}/properties/${property.slug}`, changeFrequency: 'monthly' as const, priority: .7 })), ...news.map((post) => ({ url: `${base}/news/${post.slug}`, lastModified: post.publishedAt ?? undefined, changeFrequency: 'monthly' as const, priority: .6 }))]; }

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
