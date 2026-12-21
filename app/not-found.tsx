import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import styles from './not-found.module.css'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <>
      <div className={`${styles.page} on-yellow`}>
        <i className={`star ${styles.star}`} aria-hidden="true" />
        <SiteHeader />
        <main id="main" className="wrap">
          <h1>There is no page here</h1>
          <p>The link may be old, or the address may have a typing mistake in it.</p>
          <div className={styles.actions}>
            <Link className="btn ink" href="/blog">Read the posts</Link>
            <Link className="textlink" href="/">Go to the home page</Link>
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  )
}
