import { color, contentType, ogImage, size, Star, TitleCard } from './_og/og'

export { contentType, size }
export const alt = 'AI, clearly explained. Posts by Yash Tiwari on machine learning, AI agents, small models and building a startup.'

export default function Image() {
  return ogImage(color.pink, color.ink, (
    <>
      <Star x={760} y={150} d={560} fill={color.yellow} />
      <TitleCard title={['AI, clearly', 'explained']} titleSize={136} line="Posts on machine learning, AI agents, small models and building a startup" />
    </>
  ))
}
