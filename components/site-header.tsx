import Link from 'next/link'

const pages = [
  ['about', 'About'],
  ['projects', 'Projects'],
  ['games', 'Games'],
  ['skills', 'Skills'],
  ['blog', 'Blog'],
  ['contact', 'Contact'],
] as const

export type Section = (typeof pages)[number][0]

export function PageLinks({ current }: { current?: Section }) {
  return pages.map(([id, name]) => (
    <Link key={id} href={`/${id}`} aria-current={current === id ? 'page' : undefined}>{name}</Link>
  ))
}

export function SiteHeader({ current }: { current?: Section }) {
  return (
    <header className="site-header wrap">
      <Link href="/" className="home">Yash Tiwari</Link>
      <nav className="site-nav" aria-label="Main"><PageLinks current={current} /></nav>
    </header>
  )
}
