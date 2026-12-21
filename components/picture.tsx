import { preload } from 'react-dom'
import list from '@/lib/images.json'

type Entry = { width: number; height: number; widths: number[]; base: string; print: string; preview?: string }
const pictures = list as Record<string, Entry>

/**
 * A picture from /public, sent from copies that scripts/images.mjs made ahead of time.
 * A tiny preview sits inside the page, so there is something to see before the real file arrives.
 *
 * load="now"   the main picture of a page: fetched first
 * load="soon"  fetched right away but after everything important, so it is there before anyone scrolls to it
 * load="late"  fetched when the reader gets near it
 */
export function Picture({ src, alt, sizes, load = 'late' }: { src: string; alt: string; sizes: string; load?: 'now' | 'soon' | 'late' }) {
  const p = pictures[src]
  if (!p) throw new Error(`${src} is not in lib/images.json. Run: npm run images`)
  const set = (type: string) => p.widths.map((w) => `${p.base}-${w}.${p.print}.${type} ${w}w`).join(', ')
  const fallback = `${p.base}-${p.widths.at(-1)}.${p.print}.webp`
  if (load === 'now') preload(fallback, { as: 'image', type: 'image/avif', imageSrcSet: set('avif'), imageSizes: sizes, fetchPriority: 'high' })
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={fallback}
        srcSet={set('webp')}
        sizes={sizes}
        alt={alt}
        width={p.width}
        height={p.height}
        loading={load === 'late' ? 'lazy' : 'eager'}
        fetchPriority={load === 'now' ? 'high' : load === 'soon' ? 'low' : undefined}
        decoding={load === 'now' ? 'sync' : 'async'}
        style={p.preview ? { background: `url(${p.preview}) 0 0 / 100% 100%` } : undefined}
      />
    </picture>
  )
}
