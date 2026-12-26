import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { site } from '@/lib/site'

/**
 * The full Without Ticket game. Its page is game.html next to this file, its code, sounds and models are in public/without-ticket/<version>.
 * Browsers keep those files for a year, so every change to the game goes online under a new version name.
 */
const version = 'v1'

const title = 'Without Ticket: Free 3D Mumbai Local Train Running Game'
const text = 'Run from Borivali to Churchgate with an angry ticket checker behind you. Train roofs, a packed coach, monsoon rain and Hindi voices. Free in your browser, on a phone or a computer.'
const alt = 'A student in a yellow checked shirt runs along the roof of a Mumbai local train with a ticket checker close behind, next to the words Without Ticket.'

export const dynamic = 'force-static'

export async function GET() {
  const url = `${site.url}/without-ticket`
  const files = `/without-ticket/${version}/`
  const picture = `${site.url}/without-ticket/master.jpg`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: 'Without Ticket',
    url,
    image: picture,
    description: text,
    genre: 'Endless runner',
    gamePlatform: 'Web browser',
    applicationCategory: 'Game',
    operatingSystem: 'Any',
    playMode: 'SinglePlayer',
    inLanguage: ['en', 'hi'],
    author: { '@type': 'Person', '@id': `${site.url}/#person`, name: site.name, url: site.url },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  }
  const head = `<base href="${files}">
<title>${title}</title>
<meta name="description" content="${text}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${text}">
<meta property="og:image" content="${picture}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@yrevash">
<meta name="twitter:creator" content="@yrevash">
<meta name="twitter:image" content="${picture}">
<meta name="twitter:image:alt" content="${alt}">
<script type="application/ld+json">${JSON.stringify(data)}</script>
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script>
<script defer src="/_vercel/insights/script.js"></script>`
  // After the import map: a browser may not load a module before it.
  const early = ['vendor/three.module.js', 'vendor/three.core.js', 'src/main.js', 'src/gfx.js', 'src/world.js', 'src/zones.js', 'src/course.js', 'src/people.js', 'src/audio.js'].map((file) => `<link rel="modulepreload" href="${files}${file}">`).join('')
  const html = readFileSync(join(process.cwd(), 'app/without-ticket/game.html'), 'utf8')
    .replace(/<title>.*?<\/title>/, () => head)
    .replace('</head>', () => `${early}\n</head>`)
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=31536000' } })
}
