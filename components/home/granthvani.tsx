import { Picture } from '@/components/picture'
import { site } from '@/lib/site'

const facts = [
  ['Ask a book a question', 'The answer comes from that book and shows the passages it used.'],
  ['Read verse by verse', 'The original language first, with the meaning beside it.'],
  ['Know the day', 'Tithi, nakshatra, festivals and good times, for where you are. Each moon in the ring is one tithi, and the marked one is Shukla Panchami.'],
  ['200,000+ followers', 'Across social media. On Google Play and the App Store.'],
]

/** The 30 tithis of a lunar month as moons in a ring, with the 5th (Shukla Panchami, as on the phone) at the top. */
const R = 25
const moons = Array.from({ length: 30 }, (_, i) => {
  const tithi = i + 1
  const angle = ((tithi - 5) * 12 - 90) * Math.PI / 180
  const phase = Math.cos(tithi * 12 * Math.PI / 180)
  const waxing = tithi <= 15
  return {
    tithi,
    at: `translate(${(500 + 462 * Math.cos(angle)).toFixed(1)} ${(500 + 462 * Math.sin(angle)).toFixed(1)})`,
    lit: `M0 ${-R}A${R} ${R} 0 0 ${waxing ? 1 : 0} 0 ${R}A${(R * Math.abs(phase)).toFixed(1)} ${R} 0 0 ${(phase > 0) === waxing ? 0 : 1} 0 ${-R}Z`,
  }
})

export function GranthVani() {
  return (
    <section id="granthvani" className="gv on-orange" aria-labelledby="gv-title">
      <div className="gv-grid wrap" data-p>
        <div className="gv-text">
          <h2 id="gv-title" className="h2">GranthVani</h2>
          <p className="gv-lead">My startup. Granth is the sacred book, vani is its voice. One app for the Gita, the Ramcharitmanas, the day’s panchang and your kundli, in Hindi and English.</p>
          <div className="gv-facts">
            {facts.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="gv-actions">
            <a className="btn ink" href={site.granthvaniGet}>Download now</a>
            <a className="btn white" href={site.granthvani}>Visit GranthVani</a>
          </div>
        </div>
        <div className="gv-phone">
          <div className="gv-sky">
            <svg className="gv-moons" viewBox="0 0 1000 1000" aria-hidden="true">
              {moons.map(({ tithi, at, lit }) => (
                <g key={tithi} transform={at}>
                  {tithi === 5 && <circle r="36" fill="#1f4fe0" />}
                  <circle r={R} fill="#9a4c00" />
                  {tithi === 15 ? <circle r={R} fill="#fff6dc" /> : tithi < 30 && <path d={lit} fill="#fff6dc" />}
                </g>
              ))}
            </svg>
          </div>
          <div className="gv-handset">
            <Picture src="/images/granthvani-home.png" alt="GranthVani home screen: mala jap, today’s tithi and a box to ask a question" sizes="316px" load="soon" />
          </div>
        </div>
      </div>
    </section>
  )
}
