import { MetadataRoute } from 'next';
import { CONSTANTS } from '@/lib/seo';
import { blogPosts } from '@/lib/blog';

/*
 * Sitemap rules:
 * - Only canonical, indexable, 200-status URLs on the apex host (no redirects).
 * - Each URL listed once.
 * - Owner decision (2026-12-06): channel pages (/canales/*) and legal pages
 *   (garantía, privacidad, DMCA, términos) are `noindex, follow` and are
 *   therefore NOT listed here.
 * - `lastModified` is a real content date:
 *   - articles: their own `updatedAt` / `publishedAt` / `date` from lib/blog.ts;
 *   - /soporte: the newest of its own update date and the newest article;
 *   - other core pages: the date their content was last changed
 *     (update `CORE_PAGES_UPDATED` / the per-page date when you edit a page).
 */
const CORE_PAGES_UPDATED = '2026-12-06';

const corePages: {
  path: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
  updated: string;
}[] = [
  { path: '', priority: 1.0, changeFrequency: 'weekly', updated: CORE_PAGES_UPDATED },
  { path: '/planes', priority: 0.9, changeFrequency: 'weekly', updated: CORE_PAGES_UPDATED },
  // 2026-12-08: every step and tip of every device is now in the server HTML.
  { path: '/instalacion', priority: 0.8, changeFrequency: 'monthly', updated: '2026-12-08' },
  { path: '/opiniones', priority: 0.7, changeFrequency: 'monthly', updated: CORE_PAGES_UPDATED },
  { path: '/preguntas-frecuentes', priority: 0.7, changeFrequency: 'monthly', updated: CORE_PAGES_UPDATED },
  { path: '/atencion-al-cliente', priority: 0.6, changeFrequency: 'monthly', updated: CORE_PAGES_UPDATED },
  { path: '/sobre-nosotros', priority: 0.5, changeFrequency: 'yearly', updated: CORE_PAGES_UPDATED },
];

function postDate(post: (typeof blogPosts)[number]) {
  return post.updatedAt || post.publishedAt || post.date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = `https://${CONSTANTS.DOMAIN}`;

  const staticPages: MetadataRoute.Sitemap = corePages.map(({ path, priority, changeFrequency, updated }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(updated),
    changeFrequency,
    priority,
  }));

  // Blog hub: changes whenever an article is added or updated.
  const newestPost = blogPosts.map(postDate).sort().at(-1);
  const hubUpdated = newestPost && newestPost > CORE_PAGES_UPDATED ? newestPost : CORE_PAGES_UPDATED;
  const blogHub: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/soporte`, lastModified: new Date(hubUpdated), changeFrequency: 'weekly', priority: 0.8 },
  ];

  // Articles: real modification date from the post data.
  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/soporte/${post.slug}`,
    lastModified: new Date(postDate(post)),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // De-duplicate defensively.
  const seen = new Set<string>();
  return [...staticPages, ...blogHub, ...blogPages].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
