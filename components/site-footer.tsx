import Link from 'next/link'
import { PageLinks } from '@/components/site-header'
import { handle, profiles, site } from '@/lib/site'

const colors = ['var(--orange)', 'var(--yellow)', 'var(--pink)', '#fff', 'var(--mint)', 'var(--orange)', 'var(--yellow)']

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cols">
          <div className="footer-follow">
            <h2>Get the next post</h2>
            <p>New posts go up on X the day they are out. If you use a feed reader, there is a feed too.</p>
            <div className="actions">
              <a className="btn orange" href={site.x}>Follow on X</a>
              <a className="btn yellow" href={site.coffee}>Buy me a coffee</a>
              <a className="textlink" href="/feed.xml">RSS feed</a>
            </div>
          </div>
          <nav className="footer-links" aria-label="Pages">
            <Link href="/">Home</Link>
            <PageLinks />
          </nav>
          <nav className="footer-links" aria-label="Profiles">
            {profiles.map((p) => <a key={p.name} href={p.href} rel="me">{p.name}</a>)}
            <a href={`mailto:${site.email}`}>Email</a>
            <a href={site.granthvani}>GranthVani</a>
          </nav>
        </div>
        <div className="mark" aria-hidden="true">
          {[...handle].map((c, i) => <span key={i} style={{ color: colors[i] }}>{c}</span>)}
        </div>
      </div>
    </footer>
  )
}
