import type { Metadata } from 'next'
import Link from 'next/link'
import { PageJsonLd } from '@/components/json-ld'
import { Picture } from '@/components/picture'
import { PageTop } from '@/components/page-top'
import { SiteFooter } from '@/components/site-footer'
import { pageMetadata } from '@/lib/metadata'
import { getProjectPage } from '@/lib/project-pages'
import { openCode, teamWork, type Project } from '@/lib/projects'
import { site } from '@/lib/site'
import '../pages.css'

const page = {
  title: 'Projects by Yash Tiwari: AI Agents, Small Models, Open Code',
  description: 'What Yash Tiwari has built: GranthVani, the Forge-S1 CAD model, hyrev, revvec, Postmortem, AI agents at Qoneqt and Google Summer of Code. With code.',
  path: '/projects',
}
export const metadata: Metadata = pageMetadata(page)

function Links({ project }: { project: Project }) {
  if (!project.link) return null
  return (
    <p className="p-links">
      {getProjectPage(project.id) && <Link className="textlink" href={`/projects/${project.id}`}>How {project.name} works</Link>}
      {[project.link, project.also].map((l) => l && <a key={l.href} className="textlink" href={l.href}>{l.label}<span className="visually-hidden">, {project.name}</span></a>)}
    </p>
  )
}

export default function ProjectsPage() {
  return (
    <>
      <PageJsonLd type="CollectionPage" {...page} name="Projects" items={[...openCode, ...teamWork].map((p) => ({ ...p, page: Boolean(getProjectPage(p.id)) }))} />
      <main id="main">
        <PageTop current="projects" color="green" star="var(--pink)" title="Projects" intro="My startup, the code I’ve opened up and the work I’ve done with other teams." />
        <section className="p-gv on-orange" aria-labelledby="granthvani">
          <div className="wrap">
            <div>
              <h2 id="granthvani" className="h2">GranthVani</h2>
              <p>My startup. One app to read the Gita and the Ramcharitmanas verse by verse, ask a book a question, and know the day’s tithi and festivals. In Hindi and English, on Google Play and the App Store.</p>
              <div className="p-actions">
                <a className="btn ink" href={site.granthvaniGet}>Download now</a>
                <a className="btn white" href={site.granthvani}>Visit GranthVani</a>
              </div>
            </div>
            <div className="p-phone">
              <Picture src="/images/granthvani-home.png" alt="GranthVani home screen" sizes="300px" load="soon" />
            </div>
          </div>
        </section>
        <section className="p-code wrap" aria-labelledby="open-code">
          <h2 id="open-code" className="h2">Open code</h2>
          <div className="p-blocks">
            {openCode.map((p) => (
              <article key={p.id} id={p.id}>
                <h3>{p.name}</h3>
                <p className="p-line">{p.headline}</p>
                <p>{p.text}</p>
                <p className="p-tools">{p.tools.join(', ')}</p>
                <Links project={p} />
              </article>
            ))}
          </div>
          <a className="btn ink" href={`${site.github}?tab=repositories`}>All my code on GitHub</a>
        </section>
        <section className="p-team" aria-labelledby="teams">
          <div className="wrap">
            <h2 id="teams" className="h2">With other teams</h2>
            {teamWork.map((p) => (
              <article key={p.id} id={p.id}>
                <div>
                  <h3>{p.name}</h3>
                  <p className="p-when">{p.year}</p>
                </div>
                <div>
                  <p>{p.text}</p>
                  <p className="p-tools">{p.tools.join(', ')}</p>
                  <Links project={p} />
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
