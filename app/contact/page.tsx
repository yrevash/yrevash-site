import type { Metadata } from 'next'
import Link from 'next/link'
import { PageJsonLd } from '@/components/json-ld'
import { PageTop } from '@/components/page-top'
import { SiteFooter } from '@/components/site-footer'
import { pageMetadata } from '@/lib/metadata'
import { handle, profiles, site } from '@/lib/site'
import '../pages.css'

const page = {
  title: 'Contact Yash Tiwari, AI Engineer and GranthVani Founder',
  description: 'Write to Yash Tiwari about AI work, GranthVani or a post. Email, LinkedIn, X, Instagram, GitHub and Hugging Face, all under yrevash.',
  path: '/contact',
}
export const metadata: Metadata = pageMetadata(page)

const reasons = [
  ['Work together', 'You are building with AI agents, small models or computer vision, and want help.'],
  ['GranthVani', 'You want to partner with the app, or write about it.'],
  ['The posts', 'You found a mistake, have a question, or want me to explain something next.'],
]

export default function ContactPage() {
  return (
    <>
      <PageJsonLd type="ContactPage" {...page} name="Contact" />
      <main id="main">
        <PageTop current="contact" color="mint" star="var(--blue)" title="Contact" intro="Email is the best way to reach me. I’m in Thane, near Mumbai, India.">
          <a className="p-mail" href={`mailto:${site.email}`}>{site.email}</a>
        </PageTop>
        <section className="p-reasons wrap" aria-labelledby="reasons">
          <h2 id="reasons" className="h2">Write to me about</h2>
          <dl>
            {reasons.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
          </dl>
          <p className="p-before">First time here? See <Link href="/projects">what I’ve built</Link> or read <Link href="/about">more about me</Link>.</p>
        </section>
        <section className="p-profiles" aria-labelledby="profiles">
          <div className="wrap">
            <h2 id="profiles" className="h2">I’m yrevash everywhere</h2>
            <ul>
              {profiles.map((p) => (
                <li key={p.name}><a href={p.href} rel="me"><b>{p.name}</b><span>@{handle}<br />{p.text}</span></a></li>
              ))}
              <li><a href={`mailto:${site.email}`}><b>Email</b><span>{site.email.split('@')[0]}<wbr />@{site.email.split('@')[1]}<br />The best way to reach me</span></a></li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
