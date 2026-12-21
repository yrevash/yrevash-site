import 'server-only'
import { createHash } from 'node:crypto'
import { get, put } from '@vercel/blob'

/**
 * Instagram keys last 60 days. INSTAGRAM_ACCESS_TOKEN is the first one; app/api/instagram-token swaps it
 * for a new one every week and keeps that in private Vercel Blob storage.
 */
const path = 'instagram-token.json'
const hasStore = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

type Saved = { token: string; seed: string; savedAt: string }

/** Marks which first key a saved one came from, so a new INSTAGRAM_ACCESS_TOKEN always wins. */
const seedOf = (token: string) => createHash('sha256').update(token).digest('hex').slice(0, 16)

function firstToken() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (!token) throw new Error('INSTAGRAM_ACCESS_TOKEN is not set')
  return token
}

async function readSaved(): Promise<Saved | null> {
  if (!hasStore()) return null
  const file = await get(path, { access: 'private', useCache: false })
  if (!file?.stream) return null
  const saved = (await new Response(file.stream).json()) as Saved
  return saved.seed === seedOf(firstToken()) ? saved : null
}

export async function readInstagramToken() {
  return (await readSaved())?.token ?? firstToken()
}

export async function renewInstagramToken() {
  if (!hasStore()) throw new Error('Vercel Blob is not connected, so a new key cannot be kept')
  const res = await fetch(
    `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(await readInstagramToken())}`,
    { cache: 'no-store', signal: AbortSignal.timeout(8000) },
  )
  if (!res.ok) throw new Error(`Instagram answered ${res.status}`)
  const { access_token: token, expires_in: seconds } = (await res.json()) as { access_token: string; expires_in: number }
  const saved: Saved = { token, seed: seedOf(firstToken()), savedAt: new Date().toISOString() }
  await put(path, JSON.stringify(saved), { access: 'private', allowOverwrite: true, contentType: 'application/json' })
  return { daysLeft: Math.floor(seconds / 86400) }
}
