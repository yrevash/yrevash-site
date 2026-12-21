import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProjectJsonLd } from '@/components/json-ld'
import { PageTop } from '@/components/page-top'
import { QuickAnswers } from '@/components/quick-answers'
import { SiteFooter } from '@/components/site-footer'
import { pageMetadata } from '@/lib/metadata'
import { getProjectPage, projectPages } from '@/lib/project-pages'
import { openCode } from '@/lib/projects'
import '../../pages.css'

export const dynamicParams = false
export const generateStaticParams = () => projectPages.map(({ id }) => ({ slug: id }))

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const page = getProjectPage((await params).slug)
  if (!page) return {}
  return pageMetadata({ title: page.metaTitle, description: page.metaDescription, path: `/projects/${page.id}` })
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const page = getProjectPage((await params).slug)
  const project = openCode.find((p) => p.id === page?.id)
  if (!page || !project) notFound()

  return (
    <>
      <ProjectJsonLd page={page} name={project.name} tools={project.tools} />
      <main id="main" className="p-project">
        <PageTop current="projects" color={page.color} star={page.star} title={project.name} intro={page.intro}>
          <div className="p-actions">
            {page.links.map((l, i) => <a key={l.href} className={i ? 'textlink' : 'btn ink'} href={l.href}>{l.label}</a>)}
          </div>
        </PageTop>
        {page.sections.map((s) => (
          <section key={s.title}>
            <div className="wrap">
              <h2>{s.title}</h2>
              <div>
                {s.text.map((t) => <p key={t}>{t}</p>)}
                {s.table && (
                  <table>
                    {s.table.head && <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>}
                    <tbody>
                      {s.table.rows.map(([first, ...rest]) => (
                        <tr key={first}><th scope="row">{first}</th>{rest.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>
        ))}
        <QuickAnswers items={page.answers} />
        <section className="p-end">
          <div className="wrap">
            <h2>Built with</h2>
            <div>
              <p>{project.tools.join(', ')}. {project.year}.</p>
              <div className="p-actions">
                <Link className="btn ink" href="/projects">All projects</Link>
                <Link className="textlink" href="/about">About Yash Tiwari</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
