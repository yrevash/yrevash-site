import Link from 'next/link'
import { Picture } from '@/components/picture'

/** 48 dots filled at first, then 95. */
function Dots() {
  return (
    <div className="viz viz-dots" data-in role="img" aria-label="A hundred dots: 48 filled at first, then 95">
      {Array.from({ length: 100 }, (_, i) =>
        i < 48 ? <i key={i} /> : i < 95 ? <i key={i} className="late" style={{ animationDelay: `${(i - 48) * 28}ms` }} /> : <i key={i} className="off" />,
      )}
    </div>
  )
}

const nodes = [[40, 52], [116, 30], [196, 62], [270, 34], [62, 138], [142, 120], [222, 148], [286, 112], [44, 226], [122, 208], [200, 236], [276, 214], [90, 284], [242, 290]]
const edges = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [2, 7], [3, 7], [4, 5], [5, 6], [6, 7], [4, 8], [5, 9], [6, 10], [7, 11], [8, 9], [9, 10], [10, 11], [8, 12], [9, 12], [10, 13], [11, 13]]
const trail = [0, 1, 5, 9, 10, 13]
const path = (ids: number[]) => 'M' + ids.map((i) => nodes[i].join(' ')).join('L')

function Graph() {
  return (
    <div className="viz viz-graph" data-in>
      <svg viewBox="0 0 320 320" role="img" aria-label="A question travels through linked documents until it finds the one with the answer">
        <path d={edges.map(path).join('')} fill="none" stroke="#10131a" strokeWidth="2.5" opacity=".28" />
        <path className="trail" d={path(trail)} pathLength="100" />
        {nodes.map(([x, y], i) => (
          <rect key={i} className={i === 0 ? 'asked' : i === 13 ? 'found' : undefined} x={x - 13} y={y - 16} width="26" height="32" />
        ))}
      </svg>
    </div>
  )
}

function Wave() {
  return (
    <div className="viz viz-wave" role="img" aria-label="A row of bars moving like a sound wave">
      {Array.from({ length: 17 }, (_, i) => (
        <i key={i} style={{ height: `${(26 + 62 * Math.abs(Math.sin(i * 0.55 + 0.5))).toFixed(0)}%`, animationDelay: `${-i * 130}ms` }} />
      ))}
    </div>
  )
}

const projects = [
  {
    number: '20,000+',
    label: 'identity checks a day',
    name: 'Qoneqt',
    text: 'AI agents that verify users. I rebuilt the Aadhaar pipeline and took its accuracy from 48% to 95%, then built personal agents for 250,000 users.',
    href: 'https://qoneqt.com',
    link: 'Visit Qoneqt',
    drawing: <Dots />,
  },
  {
    number: '38,600',
    label: 'documents',
    name: 'hyrev',
    text: 'Turns a company’s scattered files into a graph you can question. When the answer is not in there, it says so.',
    href: 'https://github.com/yrevash/hyrev',
    link: 'Code on GitHub',
    drawing: <Graph />,
  },
  {
    number: '2025',
    label: 'with SAT Montreal',
    name: 'Google Summer of Code',
    text: 'I ported the Puara Gestures library to the Avendish runtime in C++, so musicians can use gestures on stage with low latency.',
    href: 'https://sat-mtl.gitlab.io/collaborations/google-summer-of-code/posts/2025-contributions/work-product-2025-yashtiwari9182-puara-analysis-processors/',
    link: 'See the work',
    drawing: <Wave />,
  },
]

export function Work() {
  return (
    <section id="work" className="work on-yellow" aria-labelledby="work-title">
      <div className="work-inner wrap">
        <div className="work-head">
          <h2 id="work-title" className="h2">Work</h2>
          <Link className="btn ink" href="/projects">All projects</Link>
        </div>
        <div className="work-rows">
          {projects.map((p) => (
            <article key={p.name} className="work-row">
              <p className="work-number"><span>{p.number}</span> <span>{p.label}</span></p>
              <div className="work-text">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <a className="textlink" href={p.href}>{p.link}</a>
              </div>
              {p.drawing}
            </article>
          ))}
        </div>
        <article className="work-revvec">
          <div className="work-revvec-text">
            <h3>revvec answers <br />with no internet</h3>
            <p>Some factories and labs can never send their documents to a cloud AI. revvec runs five embedding models and a language model on one Mac, and every answer links to the page it came from.</p>
            <a className="btn yellow" href="https://revvec.vercel.app/">See revvec</a>
          </div>
          <div className="work-revvec-shot">
            <Picture src="/images/revvec.jpg" alt="revvec answering a question about the Perseverance rover, with its sources below" sizes="(max-width: 820px) 90vw, 624px" load="soon" />
          </div>
        </article>
      </div>
    </section>
  )
}
