import { color, contentType, ogImage, size, Star, TitleCard } from '../blog/_og/og'

export { contentType, size }
export const alt = 'Games by Yash Tiwari: free 3D games that run in your browser'

export default function Image() {
  return ogImage(color.blue, '#fff', (
    <>
      <Star x={760} y={150} d={560} fill={color.yellow} />
      <TitleCard title={['Games']} titleSize={170} line="Free 3D games that run in your browser" />
    </>
  ))
}
