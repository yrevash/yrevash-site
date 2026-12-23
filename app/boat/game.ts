import { withCoffee } from '@/lib/game-coffee'
import { site } from '@/lib/site'
import { html } from './page-html'
import { shareScript } from './share-script'

const name = 'Small Boat, Bad Night'
const text = 'A tiny fishing boat, waves as tall as buildings, and something under the water. Bring them home before the lighthouse goes dark.'

/** The game page. It is a plain page without the site's layout, and only its link image depends on the score. `signed` is the score as it stands in the address. */
export function gamePage(score?: number, signed?: string) {
  const url = `${site.url}/boat`
  const page = score === undefined ? url : `${url}/${signed}`
  const people = `${score} ${score === 1 ? 'person' : 'people'} brought home`
  const title = score === undefined ? name : `${people} | ${name}`
  const alt = `${score === undefined ? '' : `${people}. `}A sea monster leaps over a small fishing boat in a storm.`
  const head = `<title>${title}</title>
<link rel="canonical" href="${url}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:url" content="${page}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${text}">
<meta property="og:image" content="${page}/card.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@yrevash">
<meta name="twitter:creator" content="@yrevash">
<meta name="twitter:image" content="${page}/card.jpg">
<meta name="twitter:image:alt" content="${alt}">
<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script>
<script defer src="/_vercel/insights/script.js"></script>
<script>${shareScript}</script>`
  return new Response(withCoffee(html).replace('<!--HEAD-->', () => head), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=31536000' },
  })
}
