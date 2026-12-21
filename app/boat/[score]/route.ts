import { redirect } from 'next/navigation'
import { readScore } from '../fair'
import { gamePage } from '../game'

/** The game's "Share on X" button links here, so the post shows a picture with the player's score. */
export async function GET(_request: Request, { params }: RouteContext<'/boat/[score]'>) {
  const signed = (await params).score
  const score = readScore(signed)
  if (score === undefined) redirect('/boat')
  return gamePage(score, signed)
}
