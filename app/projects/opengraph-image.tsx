import { color, contentType, ogImage, size, Star, TitleCard } from '../blog/_og/og'

export { contentType, size }
export const alt = 'Projects by Yash Tiwari: GranthVani, Forge-S1, AI agents and open code'

export default function Image() {
  return ogImage(color.green, '#fff', (
    <>
      <Star x={760} y={150} d={560} fill={color.pink} />
      <TitleCard title={['Projects']} titleSize={170} line="GranthVani, Forge-S1, AI agents and open code" />
    </>
  ))
}
