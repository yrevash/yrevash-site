import type { MetadataRoute } from 'next'
import { posts } from '@/lib/posts'
import { site } from '@/lib/site'

/** The day the pages themselves last changed. Move it when their text or layout changes. */
const pagesUpdated = '2026-12-21'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = [pagesUpdated, ...posts.map((p) => p.date)].sort().at(-1)
  return [
    { url: site.url, lastModified },
    ...['about', 'projects', 'skills', 'contact'].map((page) => ({ url: `${site.url}/${page}`, lastModified: pagesUpdated })),
    { url: `${site.url}/blog`, lastModified },
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.date,
      images: [`${site.url}${p.cover}`],
    })),
  ]
}
