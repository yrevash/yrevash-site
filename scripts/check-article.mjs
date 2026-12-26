// Checks an article against the format we learned from Divy Yadav, Jerry PM and Nick Babich.
// add-post runs it and refuses the article if anything fails. By hand:
//
//   npm run check-article -- content/some-article.md
import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const known = /\b(Claude|ChatGPT|GPT|Opus|Codex|GitHub|AI|LLMs?|MCP|RAG|LangChain|Machine Learning)\b/
const small = new Set('a an and are for from how i in into is it my not of on or that the this to use with you your'.split(' '))
const words = (t) => new Set(t.toLowerCase().match(/[a-z]+/g)?.filter((w) => !small.has(w)) ?? [])

/** Returns a list of what is wrong. Empty means it passes. */
export function checkArticle(title, body, older = []) {
  const bad = []
  const number = title.match(/^\d+/)?.[0]
  if (!number && !/^(How|Stop|Your|Why|Do) /.test(title)) bad.push('Title: start with a number or "How To", not with the story.')
  if (/^I\b|\bI (Made|Built|Tested|Tried)\b|\bMy\b/i.test(title)) bad.push('Title: it is about me. Say what the reader gets.')
  if (!known.test(title.slice(0, 35))) bad.push('Title: name the known thing (Claude, ChatGPT, GitHub...) in the first few words.')
  if (title.length > 90) bad.push(`Title: ${title.length} letters. Keep it to 90.`)
  for (const old of older) {
    const [a, b] = [words(title), words(old)]
    const same = [...a].filter((w) => b.has(w)).length
    if (same / Math.min(a.size, b.size) >= 0.6) bad.push(`Title: too close to one we already have: "${old}"`)
  }

  const main = body.split('\n## Quick answers')[0]
  const items = main.match(/^## \d+\. /gm)?.length ?? 0
  if (number && items !== Number(number)) bad.push(`Title says ${number}, the article has ${items} numbered parts.`)
  if (items < 5 || items > 12) bad.push(`${items} numbered parts. Use 5 to 9.`)
  const start = main.replace(/!\[.*?\]\(.*?\)/g, '').trim().split('\n\n')[0]
  if (number && !/\b(prompts?|tricks?|habits?|steps?|tools?|repos?|ideas?|ways|lines)\b/i.test(start)) bad.push('Opening: the first paragraph does not say what the reader gets.')
  if (!/^## .*\b(not|skip)\b/im.test(main)) bad.push('There is no "when not to do this" part.')
  if (!main.trim().slice(-500).includes('?')) bad.push('It does not end with a question for the reader.')
  const count = main.split(/\s+/).length
  if (count < 1200 || count > 2300) bad.push(`${count} words. Use 1,400 to 2,200.`)
  if (/\[\[|\bTODO\b|\bTK\b/.test(body)) bad.push('A draft note is still in the text.')
  return bad
}

/** Titles already on the site, without the article being checked. */
export const oldTitles = (skip = '') => readdirSync('content')
  .filter((f) => f.endsWith('.md') && f !== skip)
  .map((f) => readFileSync(`content/${f}`, 'utf8').match(/^title: (.+)$/m)?.[1])
  .filter(Boolean)

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2]
  const [, head, body] = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  const title = head.match(/^title: (.+)$/m)[1]
  const bad = checkArticle(title, body, oldTitles(file.split('/').pop()))
  console.log(`${title}\n${bad.length ? bad.map((b) => `  NO  ${b}`).join('\n') : '  OK'}`)
  process.exitCode = bad.length ? 1 : 0
}
