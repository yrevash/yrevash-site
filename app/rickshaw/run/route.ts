import { finishGame, ready, startGame } from '../fair'

const headers = { 'Cache-Control': 'no-store' }
const no = (status: number) => new Response(null, { status, headers })

/** The game page calls this twice: with nothing when a game starts, and with the start code and score when it ends. */
export async function POST(request: Request) {
  if (!ready) return no(503)
  if ((request.headers.get('sec-fetch-site') ?? 'same-origin') !== 'same-origin') return no(403)
  const text = await request.text()
  if (!text) return Response.json({ start: startGame() }, { headers })
  if (text.length > 200) return no(400)
  let body: { start?: unknown; score?: unknown } | null
  try {
    body = JSON.parse(text)
  } catch {
    return no(400)
  }
  const { start, score } = body ?? {}
  if (typeof start !== 'string' || typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 99999) return no(400)
  const signed = finishGame(start, score)
  return signed ? Response.json({ score: signed }, { headers }) : no(422)
}
