import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

/** The 1200x630 link images for the game. Fonts are shared with the rest of the site, see app/blog/_og. */
const fonts = join(process.cwd(), 'app/blog/_og')
const [wide, medium, art] = await Promise.all([
  readFile(join(fonts, 'Archivo-SemiBold-Wide.ttf')),
  readFile(join(fonts, 'Archivo-Medium.ttf')),
  readFile(join(process.cwd(), 'app/rickshaw/_card/art.jpg')),
])
const artSrc = `data:image/jpeg;base64,${art.toString('base64')}`

const cream = '#fff8e6'
const yellow = '#ffc400'
const big = { display: 'flex', fontFamily: 'Archivo Wide', letterSpacing: '-0.03em', lineHeight: 1 } as const

/** The red digits of the fare meter in the game, drawn from the same seven bars. */
const bars = ['M4 2h12l-3 3H7z', 'M17 3v13l-3-2V6z', 'M17 18v13l-3-3v-8z', 'M4 32h12l-3-3H7z', 'M3 18v13l3-3v-8z', 'M3 3v13l3-2V6z', 'M4 17l2-1.6h8l2 1.6-2 1.6H6z']
const lit = ['012345', '12', '01643', '01623', '5612', '05623', '056234', '012', '0123456', '012356']

function Meter({ score }: { score: number }) {
  const digits = [...String(score).padStart(3, ' ')]
  const height = [0, 0, 0, 170, 146, 118][digits.length]
  return (
    <div style={{ display: 'flex', alignSelf: 'flex-start', alignItems: 'center', gap: 14, padding: '26px 30px', borderRadius: 16, border: '6px solid #35373a', background: '#1d0504' }}>
      <div style={{ ...big, fontSize: 92, color: '#ff3b1f', marginRight: 6 }}>₹</div>
      {digits.map((digit, i) => (
        <svg key={i} viewBox="0 0 20 34" width={(height * 20) / 34} height={height}>
          {bars.map((d, bar) => (
            <path key={bar} d={d} fill={digit !== ' ' && lit[Number(digit)].includes(String(bar)) ? '#ff3b1f' : '#3a0f0b'} />
          ))}
        </svg>
      ))}
    </div>
  )
}

/** The picture with the money on it, or with only the name of the game when there is no score. */
export async function rickshawCard(score?: number) {
  const png = new ImageResponse(
    <div style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', background: '#141414', color: cream, fontFamily: 'Archivo' }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={artSrc} width={1200} height={630} style={{ position: 'absolute', left: 0, top: 0 }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex', backgroundImage: 'linear-gradient(90deg, rgba(12,9,6,0.86) 0%, rgba(12,9,6,0.72) 36%, rgba(12,9,6,0) 62%)' }} />
      <div style={{ position: 'absolute', left: 56, top: 50, bottom: 46, width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {score === undefined ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ ...big, fontSize: 116, color: yellow }}>Monsoon</div>
            <div style={{ ...big, fontSize: 116, color: yellow }}>Meter</div>
            <div style={{ display: 'flex', marginTop: 28, fontSize: 40, lineHeight: 1.25, width: 420 }}>Mumbai, evening rain, three wheels.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ ...big, fontSize: 54, color: yellow, marginBottom: 34 }}>Monsoon Meter</div>
            <Meter score={score} />
            <div style={{ ...big, marginTop: 34, fontSize: 48 }}>made in one shift</div>
          </div>
        )}
        <div style={{ display: 'flex', fontSize: 36 }}>Play at yrevash.com/rickshaw</div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Archivo Wide', data: wide, weight: 600, style: 'normal' },
        { name: 'Archivo', data: medium, weight: 500, style: 'normal' },
      ],
    },
  )
  // A photo as PNG is over 1 MB, and some apps skip link images that big.
  const jpg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84 }).toBuffer()
  return new Response(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400, s-maxage=31536000' },
  })
}
