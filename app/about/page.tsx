import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PageJsonLd } from '@/components/json-ld'
import { PageTop } from '@/components/page-top'
import { SiteFooter } from '@/components/site-footer'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'
import '../pages.css'

const page = {
  title: 'About Yash Tiwari: GranthVani Founder and AI Engineer',
  description: 'Yash Tiwari is the founder of GranthVani and an AI engineer from Thane, near Mumbai. Work history, Google Summer of Code, studies and awards.',
  path: '/about',
}
export const metadata: Metadata = pageMetadata(page)

const history = [
  { when: 'Now', place: 'GranthVani', role: 'Founder', text: 'An app for the Gita, the Ramcharitmanas, the day’s panchang and your kundli, in Hindi and English. It has 200,000+ followers across social media.' },
  { when: 'Dec 2025 to Feb 2026', place: 'Qoneqt', role: 'Software engineer', text: 'I built agents that handle more than 20,000 user checks a day, and personal agents for more than 250,000 users.' },
  { when: 'Jun to Sep 2025', place: 'Qoneqt', role: 'AI engineer', text: 'I rebuilt the Aadhaar check from start to finish. Accuracy went from 48% to 95%.' },
  { when: 'May to Sep 2025', place: 'Google Summer of Code', role: 'Developer with SAT Montreal', text: 'I wrote C++ tools that let musicians use gestures on stage.' },
  { when: 'Mar to May 2025', place: 'Stamp ’IT Robotai', role: 'Embedded software engineer', text: 'I made object detection run at more than 30 frames a second on a Raspberry Pi.' },
]

const more = [
  ['Mechatronics engineering', 'New Horizon Institute of Technology, Thane.'],
  ['Runner-up among 100+ teams', 'ClearRoute Agentic AI Hackathon, leading a team of five.'],
  ['Robotics club lead', 'We built a navigation aid for visually impaired people.'],
  ['Courses finished', 'IBM Machine Learning, Applied Machine Learning from the University of Michigan, and computer science foundations from the University of London.'],
]

export default function AboutPage() {
  return (
    <>
      <PageJsonLd type="ProfilePage" {...page} name="About" />
      <main id="main">
        <PageTop current="about" color="yellow" star="var(--pink)" title={'About\nYash Tiwari'} intro="I’m an AI engineer and founder from Thane, near Mumbai. I build GranthVani, release small open models and write posts that explain how AI works.">
          <div className="p-photo">
            <Image src="/images/yash-tiwari-portrait.jpg" alt="Yash Tiwari smiling, in a dark shirt" width={1008} height={1080} sizes="(max-width: 820px) 90vw, 520px" preload />
          </div>
        </PageTop>
        <section className="p-story wrap" aria-label="What I do">
          <p className="p-big">I like the whole job, from training a model to keeping it running for real people.</p>
          <div>
            <p>I started with machines. I studied mechatronics, led the robotics club and squeezed vision models onto small computers. It taught me that making things fast on small hardware is a skill of its own.</p>
            <p>Then I moved to language models and agents. At Qoneqt my work ran for hundreds of thousands of people. Now I run my own startup, <a href={site.granthvani}>GranthVani</a>, and I write down what I learn so that other people can build too.</p>
            <div className="p-actions">
              <Link className="btn blue" href="/projects">See my projects</Link>
              <Link className="textlink" href="/skills">What I work with</Link>
            </div>
          </div>
        </section>
        <section className="p-history" aria-labelledby="history">
          <div className="wrap">
            <h2 id="history" className="h2">Where I’ve worked</h2>
            <ol>
              {history.map((job) => (
                <li key={job.when}>
                  <p className="p-when">{job.when}</p>
                  <div>
                    <h3>{job.place}</h3>
                    <p className="p-role">{job.role}</p>
                  </div>
                  <p>{job.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="p-more on-pink" aria-labelledby="more">
          <div className="wrap">
            <h2 id="more" className="h2">Studies and awards</h2>
            <dl>
              {more.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
