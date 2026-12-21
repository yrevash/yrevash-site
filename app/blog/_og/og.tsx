import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Shared pieces for the 1200x630 link images. Archivo is under the SIL Open Font License, see OFL.txt. */
const dir = join(process.cwd(), 'app/blog/_og')
const [wide, medium, photo] = await Promise.all([
  readFile(join(dir, 'Archivo-SemiBold-Wide.ttf')),
  readFile(join(dir, 'Archivo-Medium.ttf')),
  readFile(join(dir, 'yash.png')),
])

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const photoSrc = `data:image/png;base64,${photo.toString('base64')}`
export const color = { blue: '#1f4fe0', orange: '#f08a1d', ink: '#10131a', yellow: '#ffd02e', pink: '#ff7ab0', green: '#0b6b4f' }

const place = (x: number, y: number, d: number) => ({ position: 'absolute', left: x, top: y, width: d, height: d }) as const

export const Disc = ({ x, y, d, fill }: { x: number; y: number; d: number; fill: string }) => (
  <div style={{ ...place(x, y, d), borderRadius: d / 2, background: fill }} />
)

/** The sixteen-pointed star from app/globals.css. */
export function Star({ x, y, d, fill }: { x: number; y: number; d: number; fill: string }) {
  const points = Array.from({ length: 32 }, (_, i) => {
    const r = i % 2 ? 37 : 50
    const a = (i * Math.PI) / 16
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return <svg style={place(x, y, d)} width={d} height={d} viewBox="0 0 100 100"><polygon points={points} fill={fill} /></svg>
}

export function ogImage(background: string, ink: string, children: React.ReactNode) {
  return new ImageResponse(
    <div style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', overflow: 'hidden', background, color: ink, fontFamily: 'Archivo' }}>
      {children}
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Archivo Wide', data: wide, weight: 600, style: 'normal' },
        { name: 'Archivo', data: medium, weight: 500, style: 'normal' },
      ],
    },
  )
}

/** Name at the top, big title and one line under it: used by every page except home. */
export function TitleCard({ title, line, titleSize }: { title: string[]; line: string; titleSize: number }) {
  return (
    <div style={{ position: 'absolute', left: 64, top: 54, bottom: 54, width: 1072, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', fontFamily: 'Archivo Wide', fontSize: 32, letterSpacing: '-0.02em' }}>Yash Tiwari</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {title.map((t) => (
          <div key={t} style={{ display: 'flex', fontFamily: 'Archivo Wide', fontSize: titleSize, lineHeight: 1, letterSpacing: '-0.04em' }}>{t}</div>
        ))}
        <div style={{ display: 'flex', width: 600, marginTop: 28, fontSize: 32, lineHeight: 1.35 }}>{line}</div>
      </div>
      <div style={{ display: 'flex', fontSize: 26 }}>yrevash.com</div>
    </div>
  )
}
