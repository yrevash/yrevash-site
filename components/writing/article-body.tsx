import { Picture } from '@/components/picture'
import type { Block, Inline } from '@/lib/markdown'
import { Clip } from './clip'
import { CopyButton } from './copy-button'
import { PythonCode } from './python-code'

/** Every clip is drawn at this size. One whose name ends in -sound.mp4 is a full HD video with a sound button. */
const SILENT = { width: 1600, height: 1000 }
const WITH_SOUND = { width: 1920, height: 1080, sound: true }

export const inline = (content: Inline[]) =>
  content.map((part, i) => {
    if (typeof part === 'string') return part
    if (part.type === 'link') return <a key={i} href={part.href}>{part.text}</a>
    const Tag = part.type
    return <Tag key={i}>{part.text}</Tag>
  })

function BlockView({ block, media }: { block: Block; media: string }) {
  switch (block.type) {
    case 'heading':
      return <h2 id={block.id}>{block.text}</h2>
    case 'subheading':
      return <h3>{block.text}</h3>
    case 'paragraph':
      return <p>{inline(block.content)}</p>
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul'
      return <List>{block.items.map((item, i) => <li key={i}>{inline(item)}</li>)}</List>
    }
    case 'table':
      return (
        <table>
          <thead>
            <tr>{block.head.map((cell, i) => <th key={i} scope="col">{inline(cell)}</th>)}</tr>
          </thead>
          <tbody>
            {block.rows.map(([first, ...rest], i) => (
              <tr key={i}>
                <th scope="row">{inline(first)}</th>
                {rest.map((cell, j) => <td key={j}>{inline(cell)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'code':
      // Prompts are sentences, so they wrap. Code and terminal text scroll sideways.
      if (block.lang === 'prompt') return (
        <div className="code prompt">
          <pre tabIndex={0} role="group" aria-label="Prompt"><code>{block.code}</code></pre>
          <CopyButton label="Copy prompt" />
        </div>
      )
      return block.lang === 'python' ? (
        <div className="code">
          <pre tabIndex={0} role="group" aria-label="Python code"><PythonCode code={block.code} /></pre>
          <CopyButton />
        </div>
      ) : (
        <pre className="output" tabIndex={0} role="group" aria-label="Terminal text"><code>{block.code}</code></pre>
      )
    case 'figure':
      return (
        <figure>
          <Picture src={`${media}/${block.file}`} alt={block.alt || block.caption} sizes="(max-width: 840px) 100vw, 760px" />
          <figcaption>{block.caption}</figcaption>
        </figure>
      )
    case 'clip':
      return (
        <figure>
          <Clip
            src={`${media}/${block.file}`}
            poster={`${media}/${block.file.replace('.mp4', '.webp')}`}
            caption={block.caption}
            {...(block.file.endsWith('-sound.mp4') ? WITH_SOUND : SILENT)}
          />
          <figcaption>{block.caption}</figcaption>
        </figure>
      )
  }
}

export function ArticleBody({ blocks, slug }: { blocks: Block[]; slug: string }) {
  return blocks.map((block, i) => <BlockView key={i} block={block} media={`/blog/${slug}`} />)
}
