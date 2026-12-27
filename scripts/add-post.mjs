// Turns a finished article folder into a page on the site.
//
//   npm run add-post -- ~/personal/yrevash/articles/03-langchain-part-2/final --topic "AI agents" \
//     --title "..." --description "..." [--slug ...] [--date 2026-12-21]
//
// The folder is the "final" one: 00-title-and-cover/cover.png, then one folder per section with a text.md
// and its pictures and clips. Needs ffmpeg for clips.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import sharp from 'sharp'
import { checkArticle, oldTitles } from './check-article.mjs'

const stop = (message) => { console.error(message); process.exit(1) }
const { values: v, positionals } = parseArgs({
  allowPositionals: true,
  options: Object.fromEntries(['title', 'description', 'topic', 'slug', 'date'].map((k) => [k, { type: 'string' }])),
})
const from = resolve(positionals[0] ?? '')
const topics = readFileSync('lib/post-types.ts', 'utf8').match(/topics = \[(.*?)\]/)[1].split(',').map((t) => t.trim().slice(1, -1))

if (!positionals[0] || !existsSync(from)) stop('Give the path of the finished article folder.')
for (const key of ['title', 'description']) if (!v[key] || v[key].includes('\n')) stop(`Add --${key} "..." on one line.`)
if (!topics.includes(v.topic)) stop(`Add --topic with one of: ${topics.join(', ')}`)
const cover = join(from, '00-title-and-cover', 'cover.png')
if (!existsSync(cover)) stop(`There is no cover yet: ${cover}`)

const slug = v.slug ?? v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const date = v.date ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
const page = join('content', `${slug}.md`)
const media = join('public', 'blog', slug)
if (existsSync(page) || existsSync(media)) stop(`${slug} is already on the site. Edit ${page}, or pick another --slug.`)

const sections = readdirSync(from).filter((d) => /^\d\d-/.test(d) && existsSync(join(from, d, 'text.md'))).sort()
if (!sections.length) stop('No section folders with a text.md were found.')

const files = new Map()
const body = sections.map((section) =>
  readFileSync(join(from, section, 'text.md'), 'utf8').trim().replace(/^!\[(.*?)\]\((.+?)\)$/gm, (_, alt, name) => {
    const source = join(from, section, name)
    if (!existsSync(source)) stop(`Missing file: ${source}`)
    const short = name.replace(/^\d+-/, '')
    if (!/\.(png|mp4)$/.test(short)) stop(`Only .png and .mp4 are supported: ${source}`)
    if (files.has(short)) stop(`Two files are called ${short}. Rename one.`)
    files.set(short, source)
    return `![${alt}](${short})`
  }),
).join('\n\n')

const wrong = checkArticle(v.title, body, oldTitles())
if (wrong.length) stop(`Not in our format yet:\n  ${wrong.join('\n  ')}`)

mkdirSync(media, { recursive: true })
// If a step fails, leave nothing half made behind.
process.once('exit', (code) => { if (code) rmSync(media, { recursive: true, force: true }) })
copyFileSync(cover, join(media, 'cover.png'))
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
for (const [name, source] of files) {
  const target = join(media, name)
  if (name.endsWith('.png')) { copyFileSync(source, target); continue }
  ffmpeg('-i', source, ...(name.endsWith('-sound.mp4') ? ['-c:a', 'aac', '-b:a', '160k'] : ['-an']), '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', target)
  const frame = execFileSync('ffmpeg', ['-v', 'error', '-ss', '1', '-i', source, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1 << 28 })
  await sharp(frame).webp({ quality: 82 }).toFile(target.replace('.mp4', '.webp'))
}
writeFileSync(page, `---
title: ${v.title}
description: ${v.description}
topic: ${v.topic}
date: ${date}
coverAlt: ${v.title}
---

${body}
`)
console.log(`Added ${page} with ${sections.length} sections and ${files.size} pictures and clips.`)
console.log(`Its page will be /blog/${slug}. Check it with: npm run dev`)
