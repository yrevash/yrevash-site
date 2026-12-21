import { color, contentType, ogImage, size, Star, TitleCard } from '../blog/_og/og'

export { contentType, size }
export const alt = 'Skills of Yash Tiwari: AI agents, model training, computer vision and backend'

export default function Image() {
  return ogImage(color.orange, color.ink, (
    <>
      <Star x={760} y={150} d={560} fill={color.yellow} />
      <TitleCard title={['Skills']} titleSize={190} line="AI agents, model training, computer vision and backend, with proof" />
    </>
  ))
}
