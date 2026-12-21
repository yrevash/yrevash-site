import { timingSafeEqual } from 'node:crypto'
import { renewInstagramToken } from '@/lib/instagram-token'

/** Called once a week by the cron job in vercel.json. Vercel sends CRON_SECRET with it. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  const sent = Buffer.from(request.headers.get('authorization') ?? '')
  const wanted = Buffer.from(`Bearer ${secret}`)
  if (!secret || sent.length !== wanted.length || !timingSafeEqual(sent, wanted)) {
    return new Response('Not allowed', { status: 401 })
  }
  if (!process.env.INSTAGRAM_ACCESS_TOKEN) return Response.json({ skipped: 'Instagram is not connected' })
  try {
    return Response.json(await renewInstagramToken())
  } catch (error) {
    const message = error instanceof Error ? error.message : 'failed'
    console.error('Instagram key:', message)
    return Response.json({ error: message }, { status: 500 })
  }
}
