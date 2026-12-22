import type { MetadataRoute } from 'next'
import { games } from '@/lib/games'
import { posts } from '@/lib/posts'
import { projectPages } from '@/lib/project-pages'
import { site } from '@/lib/site'

/** The day the pages themselves last changed. Move it when their text or layout changes. */
const pagesUpdated = '2026-12-22'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = [pagesUpdated, ...posts.map((p) => p.updated ?? p.date)].sort().at(-1)
  return [
    { url: site.url, lastModified },
    ...['about', 'projects', 'games', 'skills', 'contact'].map((page) => ({ url: `${site.url}/${page}`, lastModified: pagesUpdated })),
    ...projectPages.map((p) => ({ url: `${site.url}/projects/${p.id}`, lastModified: pagesUpdated })),
    ...games.map((g) => ({ url: `${site.url}/${g.id}`, lastModified: g.updated })),
    { url: `${site.url}/blog`, lastModified },
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: p.updated ?? p.date,
      images: [`${site.url}${p.cover}`],
    })),
  ]
}
