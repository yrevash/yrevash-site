import { site } from '@/lib/site'

const link = (id = '') => `<a${id} class="coffee" href="${site.coffee}" target="_blank" rel="noopener">Buy me a coffee</a>`

/**
 * Adds the coffee link to a game page: after the name on the start screen, and next to "Copy link" on the end screen
 * (in the corner on a phone held sideways, where the boat game has no room for another line).
 * The game pages are made by the games' own build script, so this happens here and a new build of a game keeps it.
 */
export function withCoffee(html: string) {
  return html
    .replace('>@yrevash</a>', () => `>@yrevash</a> · ${link()}`)
    .replace('<button id="share">Copy link</button>', (share) => share + link(' id="coffee"'))
    .replace('</head>', () => '<style>#coffee{padding:11px 4px;color:inherit;font-size:18px;font-weight:700;text-decoration:underline;text-underline-offset:4px}@media(max-height:480px){#end>#coffee{position:absolute;left:24px;bottom:12px;font-size:15px}}</style></head>')
}
