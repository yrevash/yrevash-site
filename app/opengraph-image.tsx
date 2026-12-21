import { color, contentType, Disc, ogImage, photoSrc, size, Star } from './blog/_og/og'

export { contentType, size }
export const alt = 'Yash Tiwari, founder of GranthVani, explains AI clearly'

const name = { position: 'absolute', top: 44, fontFamily: 'Archivo Wide', fontSize: 172, lineHeight: 1, letterSpacing: '-0.045em' } as const

export default function Image() {
  return ogImage(color.blue, '#fff', (
    <>
      <Star x={34} y={250} d={214} fill={color.pink} />
      <Disc x={960} y={430} d={360} fill={color.green} />
      <Disc x={262} y={176} d={520} fill={color.orange} />
      <div style={{ ...name, left: 42 }}>Yash</div>
      <div style={{ ...name, left: 658 }}>Tiwari</div>
      <div style={{ position: 'absolute', left: 262, top: 14, width: 520, height: 682, display: 'flex', overflow: 'hidden', borderRadius: '0 0 260px 260px' }}>
        <img src={photoSrc} alt="" width={534} height={660} style={{ position: 'absolute', left: -7, top: 22 }} />
      </div>
      <div style={{ position: 'absolute', left: 44, bottom: 30, display: 'flex', padding: '14px 28px 18px', background: color.yellow, color: color.ink, fontFamily: 'Archivo Wide', fontSize: 72, lineHeight: 1, letterSpacing: '-0.035em', transform: 'rotate(-3deg)' }}>
        explains AI clearly
      </div>
      <div style={{ position: 'absolute', left: 850, top: 262, width: 270, display: 'flex', fontSize: 32, lineHeight: 1.3 }}>Founder of GranthVani</div>
    </>
  ))
}
