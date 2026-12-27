import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { WritingIndex } from '@/components/writing/writing-index'
import { posts } from '@/lib/posts'
import { pageMetadata } from '@/lib/metadata'
import { site } from '@/lib/site'
import './blog.css'

export const metadata = pageMetadata({
  title: 'Blog: AI, Machine Learning and Agents Explained | Yash Tiwari',
  description:
    'Posts by Yash Tiwari on machine learning, AI agents, small models and building a startup. Start with LangChain or machine learning.',
  path: '/blog',
})

export default function Blog() {
  return (
    <>
      <div className="w-top on-pink"><SiteHeader current="blog" /></div>
      <main id="main" className="w-index">
        <WritingIndex posts={posts}>
          <h1>AI articles</h1>
          <p className="w-intro">Posts on machine learning, AI agents, small models and building a startup. Every output you see came from code that ran. You can also read them <a href={site.medium}>on Medium</a>.</p>
        </WritingIndex>
      </main>
      <SiteFooter />
    </>
  )
}
