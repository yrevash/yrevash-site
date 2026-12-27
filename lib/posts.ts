import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { countWords, parseMarkdown, type Block, type Inline } from '@/lib/markdown'
import { topics, type Post, type Topic } from '@/lib/post-types'

/**
 * Every content/<slug>.md file is one post with its own page at /blog/<slug>.
 * The block between the --- lines at the top holds its title, date and search text.
 */
const folder = join(process.cwd(), 'content')
const required = ['title', 'description', 'topic', 'date', 'coverAlt'] as const

/** Average adult silent reading speed is about 240 words a minute. */
const WORDS_PER_MINUTE = 240

export type Article = {
  post: Post
  /** Browser tab and search result */
  metaTitle: string
  metaDescription: string
  /** Under the title */
  intro: string
  /** End of the by-line, for example the versions used */
  madeWith?: string
  /** The whole article in two sentences, shown before it starts */
  short?: string
  /** The same post on Medium */
  medium?: string
  /** Shown beside the next post */
  nextText?: string
  blocks: Block[]
  /** From the last section, if it is called "Quick answers": a question in bold, then one paragraph */
  answers: { question: string; answer: Inline[] }[]
  words: number
  minutes: number
}

function readAnswers(slug: string, blocks: Block[]) {
  const answers: Article['answers'] = []
  for (let i = 0; i < blocks.length; i += 2) {
    const [q, a] = [blocks[i], blocks[i + 1]]
    if (q.type !== 'subheading' || a?.type !== 'paragraph') throw new Error(`content/${slug}.md: each quick answer is a **question** and then one paragraph`)
    answers.push({ question: q.text, answer: a.content })
  }
  return answers
}

function read(slug: string): Article {
  const source = readFileSync(join(folder, `${slug}.md`), 'utf8')
  const parts = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!parts) throw new Error(`content/${slug}.md needs a --- block at the top`)
  const f: Record<string, string | undefined> = {}
  for (const line of parts[1].split('\n')) {
    const cut = line.indexOf(': ')
    if (cut > 0) f[line.slice(0, cut)] = line.slice(cut + 2).trim()
  }
  for (const key of required) if (!f[key]) throw new Error(`content/${slug}.md is missing "${key}"`)
  if (!topics.includes(f.topic as Topic)) throw new Error(`content/${slug}.md: topic must be one of ${topics.join(', ')}`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date!)) throw new Error(`content/${slug}.md: date must look like 2026-10-11`)

  if (f.updated && !/^\d{4}-\d{2}-\d{2}$/.test(f.updated)) throw new Error(`content/${slug}.md: updated must look like 2026-10-11`)

  if (f.medium && !/^[0-9a-f]{12}$/.test(f.medium)) throw new Error(`content/${slug}.md: medium is the 12 letters and numbers at the end of the Medium link`)

  const [body, questions = ''] = parts[2].split('\n## Quick answers\n')
  const words = countWords(parts[2])
  return {
    post: {
      slug,
      title: f.title!,
      description: f.description!,
      topic: f.topic as Topic,
      date: f.date!,
      updated: f.updated,
      cover: `/blog/${slug}/cover.png`,
      coverAlt: f.coverAlt!,
    },
    metaTitle: f.metaTitle ?? f.title!,
    metaDescription: f.metaDescription ?? f.description!,
    intro: f.intro ?? f.description!,
    madeWith: f.madeWith,
    short: f.short,
    medium: f.medium && `https://medium.com/@yrevash/${f.medium}`,
    nextText: f.nextText,
    blocks: parseMarkdown(body.trim()),
    answers: readAnswers(slug, parseMarkdown(questions.trim())),
    words,
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  }
}

/** Newest first. */
const articles = readdirSync(folder)
  .filter((file) => file.endsWith('.md'))
  .map((file) => read(file.slice(0, -3)))
  .sort((a, b) => b.post.date.localeCompare(a.post.date))

export const posts = articles.map(({ post }) => post)
export const getPost = (slug: string) => posts.find((p) => p.slug === slug)
export const getArticle = (slug: string) => articles.find(({ post }) => post.slug === slug)
