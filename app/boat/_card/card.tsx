import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

/** The 1200x630 link images for the game. Fonts are shared with the rest of the site, see app/blog/_og. */
const fonts = join(process.cwd(), 'app/blog/_og')
const [wide, medium, art] = await Promise.all([
  readFile(join(fonts, 'Archivo-SemiBold-Wide.ttf')),
  readFile(join(fonts, 'Archivo-Medium.ttf')),
  readFile(join(process.cwd(), 'app/boat/_card/art.jpg')),
])
const artSrc = `data:image/jpeg;base64,${art.toString('base64')}`

const cream = '#f7edd6'
const amber = '#ffb43c'
const big = { display: 'flex', fontFamily: 'Archivo Wide', letterSpacing: '-0.03em', lineHeight: 1 } as const

/** The picture with a score on it, or with only the name of the game when there is no score. */
export async function boatCard(score?: number) {
  const digits = String(score ?? '').length
  const png = new ImageResponse(
    <div style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', background: '#0b151a', color: cream, fontFamily: 'Archivo' }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={artSrc} width={1200} height={630} style={{ position: 'absolute', left: 0, top: 0 }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex', backgroundImage: 'linear-gradient(90deg, rgba(5,14,18,0.86) 0%, rgba(5,14,18,0.74) 38%, rgba(5,14,18,0) 66%)' }} />
      <div style={{ position: 'absolute', left: 56, top: 48, bottom: 46, width: 660, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {score === undefined ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ ...big, fontSize: 124 }}>Small</div>
            <div style={{ ...big, fontSize: 124 }}>Boat,</div>
            <div style={{ ...big, fontSize: 124, color: amber }}>Bad Night</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ ...big, fontSize: 42, letterSpacing: '-0.02em' }}>Small Boat, Bad Night</div>
            <div style={{ ...big, marginTop: 22, fontSize: [0, 288, 288, 262, 205][digits], lineHeight: 0.86, letterSpacing: '-0.05em', color: amber }}>{score}</div>
            <div style={{ ...big, marginTop: 26, fontSize: 54, lineHeight: 1.05 }}>{score === 1 ? 'person' : 'people'}</div>
            <div style={{ ...big, fontSize: 54, lineHeight: 1.05 }}>brought home</div>
          </div>
        )}
        <div style={{ display: 'flex', fontSize: 36 }}>Play at yrevash.com/boat</div>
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
