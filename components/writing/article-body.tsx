import { openSync, readSync, closeSync } from 'node:fs'
import { join } from 'node:path'
import Image from 'next/image'
import type { Block, Inline } from '@/lib/markdown'
import { Clip } from './clip'
import { CopyButton } from './copy-button'
import { PythonCode } from './python-code'

/** Every clip is drawn at this size. */
const WIDTH = 1600
const HEIGHT = 1000

/** A PNG keeps its width and height in bytes 16 to 23. */
function pngSize(src: string) {
  const head = Buffer.alloc(24)
  const file = openSync(join(process.cwd(), 'public', src), 'r')
  readSync(file, head, 0, 24, 0)
  closeSync(file)
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) }
}

const inline = (content: Inline[]) =>
  content.map((part, i) => {
    if (typeof part === 'string') return part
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
          <Image src={`${media}/${block.file}`} alt={block.alt || block.caption} {...pngSize(`${media}/${block.file}`)} sizes="(max-width: 840px) 100vw, 760px" />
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
            width={WIDTH}
            height={HEIGHT}
          />
          <figcaption>{block.caption}</figcaption>
        </figure>
      )
  }
}

export function ArticleBody({ blocks, slug }: { blocks: Block[]; slug: string }) {
  return blocks.map((block, i) => <BlockView key={i} block={block} media={`/blog/${slug}`} />)
}
