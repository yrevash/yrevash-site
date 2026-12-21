import type { Metadata } from 'next'
import Link from 'next/link'
import { PageJsonLd } from '@/components/json-ld'
import { PageTop } from '@/components/page-top'
import { SiteFooter } from '@/components/site-footer'
import { pageMetadata } from '@/lib/metadata'
import { skills } from '@/lib/skills'
import '../pages.css'

const page = {
  title: 'Skills: AI Agents, PyTorch, Computer Vision | Yash Tiwari',
  description: 'What Yash Tiwari works with: LangChain, RAG, PyTorch, LoRA, YOLO, FastAPI, C++ and more, each with a real project where it was used.',
  path: '/skills',
}
export const metadata: Metadata = pageMetadata(page)

export default function SkillsPage() {
  return (
    <>
      <PageJsonLd type="WebPage" {...page} name="Skills" />
      <main id="main">
        <PageTop current="skills" color="orange" star="var(--yellow)" title="Skills" intro="What I work with, and where I’ve used it for real." />
        <div className="p-skills">
          {skills.map((group) => (
            <section key={group.name} aria-label={group.name}>
              <div className="wrap">
                <h2>{group.name}</h2>
                <div>
                  <ul>{group.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                  <p>{group.proof}</p>
                  <p className="p-links">
                    {group.links.map((l) => <Link key={l.href} className="textlink" href={l.href}>{l.label}</Link>)}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
