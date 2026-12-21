import { color, contentType, ogImage, size, Star, TitleCard } from '../blog/_og/og'

export { contentType, size }
export const alt = 'About Yash Tiwari, founder of GranthVani and AI engineer'

export default function Image() {
  return ogImage(color.yellow, color.ink, (
    <>
      <Star x={760} y={150} d={560} fill={color.pink} />
      <TitleCard title={['About', 'Yash Tiwari']} titleSize={122} line="Founder of GranthVani and AI engineer from Thane, near Mumbai" />
    </>
  ))
}
