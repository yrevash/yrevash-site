import { redirect } from 'next/navigation'
import { readScore } from '../fair'
import { gamePage } from '../game'

/** The game's "Share on X" button links here, so the post shows a picture with the money the player made. */
export async function GET(_request: Request, { params }: RouteContext<'/rickshaw/[score]'>) {
  const signed = (await params).score
  const score = readScore(signed)
  if (score === undefined) redirect('/rickshaw')
  return gamePage(score, signed)
}
