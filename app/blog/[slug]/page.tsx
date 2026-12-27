import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleJsonLd } from '@/components/json-ld'
import { PostCard } from '@/components/post-card'
import { QuickAnswers } from '@/components/quick-answers'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { ArticleBody, inline } from '@/components/writing/article-body'
import { pageMetadata } from '@/lib/metadata'
import { formatDate } from '@/lib/post-types'
import { getArticle, posts } from '@/lib/posts'
import { site } from '@/lib/site'
import '../blog.css'

export const dynamicParams = false
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const article = getArticle((await params).slug)
  if (!article) return {}
  const { post, metaTitle, metaDescription } = article
  return pageMetadata({
    title: metaTitle,
    description: metaDescription,
    path: `/blog/${post.slug}`,
    article: { published: post.date, updated: post.updated, section: post.topic },
  })
}

export default async function ArticlePage({ params }: PageProps<'/blog/[slug]'>) {
  const article = getArticle((await params).slug)
  if (!article) notFound()
  const { post, blocks, words, minutes } = article
  const next = posts[(posts.indexOf(post) + 1) % posts.length]
  // Both titles end the same way, so the break always falls before "Clearly".
  const [name, rest] = post.title.split(/ (?=Clearly )/)

  return (
    <>
      <div className="a-top"><SiteHeader current="blog" /></div>
      <main id="main">
        <article>
          <header className="a-hero">
            <i className="a-sun" aria-hidden="true" />
            <i className="star a-star" aria-hidden="true" />
            <div className="wrap">
              <h1>{name}{rest && <> <br />{rest}</>}</h1>
              <p className="w-intro">{article.intro}</p>
              <p className="a-byline">
                By <Link href="/">{site.name}</Link>, <time dateTime={post.date}>{formatDate(post.date)}</time>. {`A ${minutes} minute read.`}
                {article.madeWith && ` ${article.madeWith}`}
              </p>
            </div>
          </header>
          <div className="a-grid wrap">
            <nav className="a-toc on-yellow" aria-labelledby="toc">
              <h2 id="toc">In this post</h2>
              <ol>
                {blocks.map((block) => block.type === 'heading' && (
                  <li key={block.id}><a href={`#${block.id}`}>{block.text}</a></li>
                ))}
              </ol>
            </nav>
            <div className="prose">
              {article.short && <p className="a-short"><strong>In short:</strong> {article.short}</p>}
              <ArticleBody blocks={blocks} slug={post.slug} />
              <p className="a-coffee"><span>If this helped you, you can buy me a coffee. It helps me write more.</span> <a className="btn ink" href={site.coffee}>Buy me a coffee</a></p>
              <p className="a-medium">{article.medium ? <>This article is <a href={article.medium}>also on Medium</a>, where you can clap, comment or save it.</> : <>I also write <a href={site.medium}>on Medium</a>.</>}</p>
            </div>
          </div>
        </article>
        {article.answers.length > 0 && <QuickAnswers items={article.answers.map((a) => ({ ...a, answer: inline(a.answer) }))} />}
        {next !== post && (
          <section className="a-next on-pink" aria-labelledby="next">
            <div className="wrap">
              <div>
                <h2 id="next">Read this next</h2>
                {article.nextText && <p>{article.nextText}</p>}
              </div>
              <PostCard post={next} showTopic />
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
      <ArticleJsonLd post={post} description={article.metaDescription} words={words} medium={article.medium} />
    </>
  )
}
