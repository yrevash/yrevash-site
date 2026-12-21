import Image from 'next/image'
import { site } from '@/lib/site'

export function Hero() {
  return (
    <section className="hero" data-hero aria-labelledby="hero-title">
      <div className="hero-scene">
        <i className="hero-star star" aria-hidden="true" />
        <i className="hero-green" aria-hidden="true" />
        <i className="hero-sun" aria-hidden="true" />
        <h1 id="hero-title">
          <span className="hero-first">Yash</span>{' '}
          <span className="hero-last">Tiwari</span>{' '}
          <span className="hero-slab"><span>explains AI clearly</span></span>
        </h1>
        <div className="hero-figure">
          <div className="hero-cut">
            <Image
              src="/images/yash-tiwari.png"
              alt="Yash Tiwari, smiling, in a navy blazer and white shirt"
              width={1022}
              height={1264}
              sizes="(max-width: 999px) 83vw, (max-width: 1560px) 43vw, 673px"
              preload
              fetchPriority="high"
            />
          </div>
        </div>
        <div className="hero-intro">
          <p>I’m the founder of GranthVani. I break down what is new in AI, and what it means for people who build.</p>
          <div className="hero-actions">
            <a className="btn orange" href={site.x}>Follow on X</a>
            {site.instagram && <a className="btn white" href={site.instagram}>Instagram</a>}
            <a className="textlink" href="#granthvani">See GranthVani</a>
          </div>
        </div>
      </div>
    </section>
  )
}

const topics = [
  ['Machine learning', 'var(--pink)'],
  ['AI agents', 'var(--orange)'],
  ['Small models', 'var(--mint)'],
  ['LangChain', '#fff'],
  ['Building a startup', 'var(--pink)'],
]

/** Decorative moving strip. The list is repeated so the loop has no gap, even on very wide screens. */
export function Band() {
  return (
    <div className="band" aria-hidden="true">
      <div className="band-belt">
        <div className="band-run">
          {[0, 1, 2, 3].map((copy) => (
            <span key={copy}>
              {topics.map(([name, color]) => (
                <span key={name}><b>{name}</b><i className="star" style={{ background: color }} /></span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
