import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { site } from '@/lib/site'

/**
 * Two versions of one game, made from the same prompt by two AI models. The games' own code is in public/without-ticket,
 * exactly as the models wrote it. The page around it is the same for both: search text, link picture, analytics and one line of links.
 */
const checkers = {
  patil: {
    title: 'Without Ticket: Run from Inspector Patil',
    alt: 'A student runs along the railway tracks in Mumbai with ticket checker Inspector Patil right behind, under the Without Ticket logo.',
    first: 'main.js',
  },
  'chhedi-lal': {
    title: 'Without Ticket: Run from Shri Chhedi Lal, T.C.',
    alt: 'Ticket checker Shri Chhedi Lal, with a big moustache, holds a student by the arm next to a Mumbai local train and the Without Ticket logo.',
    first: 'src/main.js',
  },
}
type Checker = keyof typeof checkers

const text = 'A free 3D runner in your browser, set on a Mumbai local train line. You have no ticket, and the ticket checker has seen you. Switch tracks, jump, slide and run.'

export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => Object.keys(checkers).map((checker) => ({ checker }))

export async function GET(_: Request, { params }: { params: Promise<{ checker: string }> }) {
  const id = (await params).checker as Checker
  const { title, alt, first } = checkers[id]
  const url = `${site.url}/without-ticket/${id}`
  const picture = `${site.url}/without-ticket/${id}.jpg`
  const head = `<title>${title}</title>
<meta name="description" content="${text}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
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
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script>
<script defer src="/_vercel/insights/script.js"></script>`
  // After the import map: a browser may not load a module before it.
  const early = ['/without-ticket/three/three.module.js', '/without-ticket/three/three.core.js', first].map((file) => `<link rel="modulepreload" href="${file}">`).join('')
  // Both games show their pause button only during a run, so the links are there before and after it and never under a thumb.
  const links = `<style>.by{position:fixed;z-index:50;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);white-space:nowrap;font:600 12px/1.3 system-ui,sans-serif;color:#fff;background:rgba(20,16,30,.62);border-radius:99px;padding:5px 11px}.by a{color:#fff}body:has(#pause:not([hidden]),#bPause:not([hidden])) .by{display:none}</style>
<p class="by" style="margin:0"><a href="${site.url}">@yrevash</a> · <a href="${site.coffee}" target="_blank" rel="noopener">Buy me a coffee</a></p>`
  const html = readFileSync(join(process.cwd(), 'app/without-ticket/[checker]', `${id}.html`), 'utf8')
    .replace('<!--HEAD-->', () => head)
    .replace('</head>', () => `${early}\n</head>`)
    .replace('</body>', () => `${links}\n</body>`)
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=31536000' } })
}
