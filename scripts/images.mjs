// Makes every picture on the site ready before a visitor asks for it. Runs by itself before "dev" and "build".
//
// For each picture in public/images and public/blog it writes AVIF and WebP copies in a few widths to public/img.
// The name holds a fingerprint of the picture, so browsers can keep a copy for good (see headers in next.config.ts).
// lib/images.json lists the copies and holds a tiny preview of each picture for components/picture.tsx.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import sharp from 'sharp'

const WIDTHS = [480, 750, 1080, 1600]
const SETTINGS = { avif: { quality: 56, effort: 5 }, webp: { quality: 82, effort: 5 } }
const out = 'public/img'
/** Vercel keeps .next/cache between builds, so only new pictures are made again. */
const cache = '.next/cache/pictures'
const recipe = createHash('sha256').update(JSON.stringify([WIDTHS, SETTINGS, sharp.versions.sharp])).digest('hex')

mkdirSync(out, { recursive: true })
mkdirSync(cache, { recursive: true })

const files = ['public/images', 'public/blog'].flatMap((folder) =>
  readdirSync(folder, { recursive: true }).map((file) => join(folder, file)).filter((file) => /\.(png|jpe?g)$/.test(file)))

/** See-through pictures that need a preview, and how wide it is. */
const CUTOUTS = { 'public/images/yash-tiwari.png': 240 }

/** An inline picture small enough to sit in the page. A cut-out keeps its shape, pulled in a little so it never shows around the real one. */
async function preview(file, source, alpha) {
  if (!alpha) return `data:image/webp;base64,${(await sharp(source).resize(24).webp({ quality: 40 }).toBuffer()).toString('base64')}`
  if (!CUTOUTS[file]) return undefined
  const { data, info } = await sharp(source).resize(CUTOUTS[file]).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const shape = await sharp(data, { raw: info }).extractChannel(3).blur(1.5).linear(4, -740).toColourspace('b-w').raw().toBuffer()
  for (let i = 0; i < shape.length; i++) data[i * 4 + 3] = Math.min(data[i * 4 + 3], shape[i])
  return `data:image/webp;base64,${(await sharp(data, { raw: info }).webp({ quality: 45, alphaQuality: 60, effort: 6 }).toBuffer()).toString('base64')}`
}

const used = new Set()
const list = {}
async function make(file) {
  const source = readFileSync(file)
  const print = createHash('sha256').update(recipe).update(source).digest('hex').slice(0, 10)
  const { width, height, hasAlpha } = await sharp(source).metadata()
  const alpha = hasAlpha && !(await sharp(source).stats()).isOpaque
  const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])]
  const slug = file.startsWith('public/blog/') ? `${file.split('/')[2]}-${basename(file, extname(file))}` : basename(file, extname(file))
  const name = (w, type) => `${slug}-${w}.${print}.${type}`
  for (const type of Object.keys(SETTINGS)) for (const w of widths) {
    const target = name(w, type)
    used.add(target)
    if (!existsSync(join(cache, target))) await sharp(source).resize(w)[type](SETTINGS[type]).toFile(join(cache, target))
    if (!existsSync(join(out, target))) copyFileSync(join(cache, target), join(out, target))
  }
  list[file.slice('public'.length)] = {
    width, height, widths, base: `/img/${slug}`, print,
    preview: await preview(file, source, alpha),
  }
}

const queue = [...files]
await Promise.all(Array.from({ length: 4 }, async () => { for (let f; (f = queue.shift());) await make(f) }))
for (const folder of [out, cache]) for (const file of readdirSync(folder)) if (!used.has(file)) rmSync(join(folder, file))
writeFileSync('lib/images.json', JSON.stringify(Object.fromEntries(Object.entries(list).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + '\n')
console.log(`Pictures ready: ${files.length} in ${used.size} copies.`)
