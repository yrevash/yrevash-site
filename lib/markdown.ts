/**
 * A small parser for the markdown the articles use: headings, paragraphs, lists, tables,
 * fenced code, and an image or clip on its own line with an italic caption under it.
 * Inline: `code`, **bold**, *italic* and [links](https://...).
 */
export type Inline = string | { type: 'code' | 'strong' | 'em'; text: string } | { type: 'link'; text: string; href: string }

export type Block =
  | { type: 'heading'; id: string; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; content: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'figure' | 'clip'; file: string; alt: string; caption: string }

const inlinePattern = /`([^`]+)`|\*\*(.+?)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g

export function parseInline(text: string): Inline[] {
  const out: Inline[] = []
  let last = 0
  for (const m of text.matchAll(inlinePattern)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push({ type: 'code', text: m[1] })
    else if (m[2]) out.push({ type: 'strong', text: m[2] })
    else if (m[3]) out.push({ type: 'em', text: m[3] })
    else out.push({ type: 'link', text: m[4], href: m[5] })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const cells = (row: string) => row.replace(/^\||\|$/g, '').split('|').map((c) => parseInline(c.trim()))

function parseChunk(lines: string[]): Block {
  const [first] = lines
  const media = first.match(/^!\[(.*)\]\(([^)]+)\)$/)
  if (media) {
    const caption = (lines[1] ?? '').replace(/^\*|\*$/g, '')
    return { type: media[2].endsWith('.mp4') ? 'clip' : 'figure', file: media[2], alt: media[1], caption }
  }
  if (first.startsWith('## ')) return { type: 'heading', id: slugify(first.slice(3)), text: first.slice(3) }
  if (first.startsWith('|')) return { type: 'table', head: cells(first), rows: lines.slice(2).map(cells) }
  if (/^(-|\d+\.) /.test(first)) {
    return { type: 'list', ordered: first[0] !== '-', items: lines.map((l) => parseInline(l.replace(/^(-|\d+\.) /, ''))) }
  }
  const text = lines.join(' ')
  const alone = text.match(/^\*\*([^*]+)\*\*$/)
  return alone ? { type: 'subheading', text: alone[1] } : { type: 'paragraph', content: parseInline(text) }
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  let chunk: string[] = []
  let fence: { lang: string; lines: string[] } | null = null
  const flush = () => {
    if (chunk.length) blocks.push(parseChunk(chunk))
    chunk = []
  }
  for (const line of source.split('\n')) {
    if (fence) {
      if (line === '```') {
        blocks.push({ type: 'code', lang: fence.lang, code: fence.lines.join('\n') })
        fence = null
      } else fence.lines.push(line)
    } else if (line.startsWith('```')) {
      flush()
      fence = { lang: line.slice(3), lines: [] }
    } else if (line.trim() === '') flush()
    else chunk.push(line)
  }
  flush()
  return blocks
}

/** Words a reader goes through: text, captions and code, but not image lines or code fences. */
export const countWords = (source: string) =>
  (source.replace(/^(!\[.*|```.*)$/gm, '').match(/\S+/g) ?? []).length
