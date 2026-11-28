import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getNewsBySlug } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { getNewsVisual, PublicPageHero } from '@/components/PublicUI';
import { JsonLd } from '@/components/JsonLd';
import { absoluteUrl, ORGANISATION_ID, pageMetadata } from '@/lib/seo';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const post = await getNewsBySlug(params.slug);
  if (!post) return { title: 'Story not found', robots: { index: false } };
  const visual = getNewsVisual(post.slug);
  return pageMetadata({ title: post.title, description: post.summary, path: `/news/${post.slug}`, image: visual, type: 'article', publishedTime: post.publishedAt, modifiedTime: post.updatedAt });
}

export default async function NewsDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const post = await getNewsBySlug(params.slug);
  if (!post) notFound();
  const featuredImage = getNewsVisual(post.slug);

  return <main>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'NewsArticle', mainEntityOfPage: absoluteUrl(`/news/${post.slug}`), headline: post.title.slice(0, 110), description: post.summary, image: [absoluteUrl(featuredImage.src)], ...(post.publishedAt ? { datePublished: post.publishedAt.toISOString() } : {}), dateModified: post.updatedAt.toISOString(), articleSection: post.category, inLanguage: 'en-GB', author: { '@type': 'Person', name: post.authorName }, publisher: { '@id': ORGANISATION_ID } }} />
    <PublicPageHero breadcrumbs={[{ name: 'News', path: '/news' }, { name: post.title, path: `/news/${post.slug}` }]} eyebrow={`${post.category} - ${formatDate(post.publishedAt)}`} title={post.title} intro={post.summary} image={featuredImage} />
    <section className="section"><div className="container content-grid"><article className="prose"><p>{post.content}</p><p>At Safe Nest we share what we are learning because good housing and support should be shaped by the people who use it. If you would like to talk with us about this story, <a href="/contact" style={{ color: 'var(--teal-700)', textDecoration: 'underline' }}>get in touch</a>.</p></article><aside className="info-card"><h3>About this story</h3><p>Written by {post.authorName}</p><p>Published {formatDate(post.publishedAt)}</p></aside></div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
