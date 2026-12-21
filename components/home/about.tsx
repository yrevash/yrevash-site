import Link from 'next/link'

const jobs = [
  ['GranthVani', 'Founder, now'],
  ['Qoneqt', 'Software engineer and AI engineer, 2025 to 2026'],
  ['Google Summer of Code', 'Developer with SAT Montreal, 2025'],
  ['Stamp ’IT Robotai', 'Embedded software engineer, 2025'],
  ['ClearRoute Agentic AI Hackathon', 'Runner-up among 100+ teams'],
]

export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="about-grid wrap" data-p>
        <div className="about-text">
          <h2 id="about-title" className="h2">About</h2>
          <p>I’m an AI engineer and founder from Thane, near Mumbai. I work on language models, agents and computer vision, from training the model to keeping it running for real users.</p>
          <p>I studied mechatronics engineering at New Horizon Institute of Technology. These days I build GranthVani, release small open models and write posts that explain how this all works.</p>
          <div className="about-links">
            <Link className="btn white" href="/about">More about me</Link>
            <Link className="textlink" href="/skills">My skills</Link>
            <Link className="textlink" href="/contact">Contact me</Link>
          </div>
        </div>
        <dl className="about-jobs">
          {jobs.map(([place, role]) => (
            <div key={place}>
              <dt>{place}</dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
