import { site } from '@/lib/site'
import type { Post } from '@/lib/post-types'

const personId = `${site.url}/#person`
const websiteId = `${site.url}/#website`

function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

const person = {
  '@type': 'Person',
  '@id': personId,
  name: site.name,
  alternateName: 'yrevash',
  url: site.url,
  image: `${site.url}/images/yash-tiwari.png`,
  description: site.description,
  jobTitle: 'Founder of GranthVani',
  email: `mailto:${site.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Thane', addressRegion: 'Maharashtra', addressCountry: 'IN' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'New Horizon Institute of Technology' },
  knowsAbout: ['Artificial intelligence', 'Machine learning', 'AI agents', 'Large language models', 'Computer vision', 'LangChain', 'PyTorch'],
  worksFor: {
    '@type': 'Organization',
    name: 'GranthVani',
    url: site.granthvani,
    founder: { '@id': personId },
  },
  sameAs: [site.x, site.linkedin, site.github, site.instagram],
}

/** For About, Projects, Skills and Contact. Each one is about the same person, so Google can join them up. */
export function PageJsonLd({ type, title, description, path, name, items }: {
  type: 'ProfilePage' | 'CollectionPage' | 'WebPage' | 'ContactPage'
  title: string
  description: string
  path: string
  /** Short name in the trail under the search result */
  name: string
  items?: { id: string; name: string; headline: string }[]
}) {
  const url = `${site.url}${path}`
  return (
    <JsonLd
      graph={[
        {
          '@type': type,
          '@id': `${url}#page`,
          url,
          name: title,
          description,
          inLanguage: 'en',
          isPartOf: { '@type': 'WebSite', '@id': websiteId, name: site.name, url: site.url },
          [type === 'CollectionPage' ? 'about' : 'mainEntity']: { '@id': personId },
          ...(items && {
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, description: p.headline, url: `${url}#${p.id}` })),
            },
          }),
        },
        person,
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
            { '@type': 'ListItem', position: 2, name, item: url },
          ],
        },
      ]}
    />
  )
}

export function HomeJsonLd() {
  return (
    <JsonLd
      graph={[
        person,
        {
          '@type': 'WebSite',
          '@id': websiteId,
          name: site.name,
          url: site.url,
          description: site.description,
          inLanguage: 'en',
          publisher: { '@id': personId },
        },
      ]}
    />
  )
}

export function ArticleJsonLd({ post, headline = post.title, description = post.description, words }: {
  post: Post
  headline?: string
  description?: string
  words?: number
}) {
  const url = `${site.url}/blog/${post.slug}`
  const author = { '@type': 'Person', '@id': personId, name: site.name, url: site.url }
  return (
    <JsonLd
      graph={[
        {
          '@type': 'BlogPosting',
          '@id': `${url}#article`,
          mainEntityOfPage: url,
          url,
          headline,
          description,
          image: `${site.url}${post.cover}`,
          datePublished: post.date,
          dateModified: post.date,
          author,
          publisher: author,
          articleSection: post.topic,
          wordCount: words,
          inLanguage: 'en',
          isPartOf: { '@type': 'WebSite', '@id': websiteId, name: site.name, url: site.url },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${site.url}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
          ],
        },
      ]}
    />
  )
}
