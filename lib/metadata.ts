import type { Metadata } from 'next'
import { site } from '@/lib/site'

const feed = { 'application/rss+xml': [{ url: '/feed.xml', title: `${site.name}, new posts` }] }

/**
 * Metadata for one page. A page that sets openGraph or alternates replaces the layout's whole object,
 * so everything those need is repeated here.
 */
export function pageMetadata({ title, description, path, article }: {
  title: string
  description: string
  path: string
  article?: { published: string; updated?: string; section: string }
}): Metadata {
  const shared = { title, description, url: path, siteName: site.name, locale: 'en_GB' }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path, types: feed },
    openGraph: article
      ? { ...shared, type: 'article', publishedTime: article.published, modifiedTime: article.updated ?? article.published, section: article.section, authors: [site.url] }
      : { ...shared, type: 'website' },
    twitter: { card: 'summary_large_image', site: '@yrevash', creator: '@yrevash', title, description },
  }
}

/** For app/page.tsx: export const metadata = homeMetadata */
export const homeMetadata = pageMetadata({ title: site.title, description: site.description, path: '/' })
