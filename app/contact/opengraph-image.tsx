import { color, contentType, ogImage, size, Star, TitleCard } from '../blog/_og/og'

export { contentType, size }
export const alt = 'Contact Yash Tiwari'

export default function Image() {
  return ogImage('#a5ecd0', color.ink, (
    <>
      <Star x={760} y={150} d={560} fill={color.blue} />
      <TitleCard title={['Contact']} titleSize={170} line="Write to me about AI work, GranthVani or a post" />
    </>
  ))
}
