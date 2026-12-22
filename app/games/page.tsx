import type { Metadata } from 'next'
import { PageJsonLd } from '@/components/json-ld'
import { Picture } from '@/components/picture'
import { PageTop } from '@/components/page-top'
import { SiteFooter } from '@/components/site-footer'
import { games } from '@/lib/games'
import { pageMetadata } from '@/lib/metadata'
import '../pages.css'

const page = {
  title: 'Games by Yash Tiwari: Free 3D Browser Games Made with AI',
  description: 'Free 3D games by Yash Tiwari that run in your browser, made with Claude Opus 5.6. Drive a rickshaw in the Mumbai rain or steer a small boat through a storm.',
  path: '/games',
}
export const metadata: Metadata = pageMetadata(page)

export default function GamesPage() {
  return (
    <>
      <PageJsonLd type="CollectionPage" {...page} name="Games" items={games.map((g) => ({ ...g, path: `/${g.id}` }))} />
      <main id="main">
        <PageTop current="games" color="blue" star="var(--yellow)" title="Games" intro="Small 3D games I’m making with Claude Opus 5.6. They’re free and run in your browser, with nothing to install." />
        <div className="p-games wrap">
          {games.map((g, i) => (
            <article key={g.id} id={g.id} aria-labelledby={`${g.id}-name`}>
              {/* Plain links: the games are full pages of their own, outside the site's layout. */}
              <a className="p-shot" href={`/${g.id}`} tabIndex={-1} aria-hidden="true">
                <Picture src={g.picture} alt={g.alt} sizes="(max-width: 820px) 100vw, 760px" load={i === 0 ? 'soon' : 'late'} />
              </a>
              <div>
                <h2 id={`${g.id}-name`}>{g.name}</h2>
                <p className="p-line">{g.headline}</p>
                <p>{g.text}</p>
                <p><b>On a computer:</b> {g.keys}</p>
                <p><b>On a phone:</b> use the buttons on the screen. It’s best with the phone sideways.</p>
                <a className="btn" href={`/${g.id}`}>{g.play}</a>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
