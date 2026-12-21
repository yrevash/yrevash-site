import { homeMetadata } from '@/lib/metadata'
import { About } from '@/components/home/about'
import { ForgePart } from '@/components/home/forge-part'
import { GranthVani } from '@/components/home/granthvani'
import { Band, Hero } from '@/components/home/hero'
import { Latest } from '@/components/home/latest'
import { HomeMotion } from '@/components/home/motion'
import { SpamFilter } from '@/components/home/spam-filter'
import { Work } from '@/components/home/work'
import { HomeJsonLd } from '@/components/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import '@/components/home/home.css'

export const metadata = homeMetadata

/** Checks for a new Instagram video at most once an hour. */
export const revalidate = 3600

export default function Home() {
  return (
    <>
      <HomeJsonLd />
      <div className="home-top"><SiteHeader /></div>
      <main id="main" className="home">
        <Hero />
        <Band />
        <Latest />
        <SpamFilter />
        <GranthVani />
        <ForgePart />
        <Work />
        <About />
      </main>
      <SiteFooter />
      <HomeMotion />
    </>
  )
}
