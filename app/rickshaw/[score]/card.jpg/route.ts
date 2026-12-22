import { redirect } from 'next/navigation'
import { rickshawCard } from '../../_card/card'
import { readScore } from '../../fair'

export async function GET(_request: Request, { params }: RouteContext<'/rickshaw/[score]/card.jpg'>) {
  const score = readScore((await params).score)
  if (score === undefined) redirect('/rickshaw/card.jpg')
  return rickshawCard(score)
}
