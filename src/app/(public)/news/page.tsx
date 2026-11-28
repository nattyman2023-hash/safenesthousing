import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedNews } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { getFeaturedVisual, PublicPageHero } from '@/components/PublicUI';
import { pageMetadata, webPageSchema } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';

const featuredImage = getFeaturedVisual('news');

const PAGE = { title: "News and stories", description: "News, resident stories, reports, and community updates from Safe Nest Housing & Support.", path: '/news' };
export const metadata: Metadata = pageMetadata({ ...PAGE, image: featuredImage });

export default async function NewsPage() {
  const posts = await getPublishedNews();
  return <main>
    <JsonLd data={webPageSchema({ type: 'CollectionPage', name: PAGE.title, description: PAGE.description, path: PAGE.path })} />
    <PublicPageHero breadcrumbs={[{ name: "News", path: '/news' }]} eyebrow="News & stories" title="From the Nest" intro="Updates, ideas, and honest reflections from our homes and the people connected to them." image={featuredImage} />
    <section className="section"><div className="container">{posts.length ? <div className="news-grid">{posts.map((post, index) => <Link href={`/news/${post.slug}`} key={post.slug} className={`news-card ${index === 0 ? 'featured' : ''}`}><p className="news-meta">{post.category} - {formatDate(post.publishedAt)}</p><h2>{post.title}</h2><p>{post.summary}</p><span className="text-link">Read more <span aria-hidden="true">-&gt;</span></span></Link>)}</div> : <div className="empty-state"><h3>No news has been published yet</h3><p>Updates and stories appear here once they have been written and approved. In the meantime, please contact us if you would like to know more about our work.</p></div>}</div></section>
  </main>;
}

// Rendered on every request: services, homes, news and settings are edited in the CRM, and a
// build-time snapshot would keep serving stale content (e.g. an empty referral menu) until the
// next deploy.
export const dynamic = 'force-dynamic';
