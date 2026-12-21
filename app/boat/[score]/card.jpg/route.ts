import { redirect } from 'next/navigation'
import { boatCard } from '../../_card/card'
import { readScore } from '../../game'

export async function GET(_request: Request, { params }: RouteContext<'/boat/[score]/card.jpg'>) {
  const score = readScore((await params).score)
  if (score === undefined) redirect('/boat/card.jpg')
  return boatCard(score)
}
