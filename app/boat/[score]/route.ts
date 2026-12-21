import { redirect } from 'next/navigation'
import { gamePage, readScore } from '../game'

/** The game's "Share on X" button links here, so the post shows a picture with the player's score. */
export async function GET(_request: Request, { params }: RouteContext<'/boat/[score]'>) {
  const score = readScore((await params).score)
  if (score === undefined) redirect('/boat')
  return gamePage(score)
}
