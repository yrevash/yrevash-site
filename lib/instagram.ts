import 'server-only'
import { unstable_cache } from 'next/cache'
import { readInstagramToken } from '@/lib/instagram-token'

export type Video = { href: string; date: string; title: string; cover: string }

const HOUR = 3600

/** Throws on any failure. The cache below then keeps the last good answer. */
async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
  // The address can hold a key, so only the host goes in the message.
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`)
  return res.json() as Promise<T>
}

const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}…`

type Media = {
  permalink: string
  timestamp: string
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'
  thumbnail_url?: string
  caption?: string
}

const loadLatestVideo = unstable_cache(
  async (): Promise<Video | null> => {
    const token = await readInstagramToken()
    const query = `fields=permalink,timestamp,media_type,thumbnail_url,caption&limit=25&access_token=${encodeURIComponent(token)}`
    const { data } = await getJson<{ data: Media[] }>(`https://graph.instagram.com/me/media?${query}`)
    const reel = data.find((m) => m.media_type === 'VIDEO' && m.thumbnail_url)
    if (!reel) return null
    const firstLine = reel.caption?.split('\n').map((l) => l.trim()).find((l) => l && !l.startsWith('#'))
    return {
      href: reel.permalink,
      date: reel.timestamp.replace(/([+-]\d\d)(\d\d)$/, '$1:$2'),
      title: firstLine ? clip(firstLine, 110) : 'Watch on Instagram',
      cover: reel.thumbnail_url!,
    }
  },
  ['instagram-video'],
  { revalidate: HOUR },
)

/** The newest video, or null, and then the home page leaves the Videos column out. */
export async function getLatestVideo(): Promise<Video | null> {
  if (!process.env.INSTAGRAM_ACCESS_TOKEN) return null
  try {
    return await loadLatestVideo()
  } catch (error) {
    console.error('Instagram video:', error instanceof Error ? error.message : 'failed')
    return null
  }
}
