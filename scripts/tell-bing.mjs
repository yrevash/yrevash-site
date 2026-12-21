// Tells Bing (and the other search engines that use IndexNow) that pages are new or changed.
// Run it after a deploy is live:
//
//   npm run tell-bing                          every page in the sitemap
//   npm run tell-bing -- /blog/my-new-post     only these
//
// The key is not a secret: it proves we own the site because the same text is at /<key>.txt
const site = 'https://www.yrevash.com'
const key = '358f39453c7f36477e80005f90e1e45e'

const paths = process.argv.slice(2)
const urlList = paths.length
  ? paths.map((p) => new URL(p, site).href)
  : [...(await (await fetch(`${site}/sitemap.xml`)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])

const reply = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
})
console.log(`${urlList.length} pages sent. Answer: ${reply.status} ${reply.statusText}`)
if (!reply.ok) { console.error(await reply.text()); process.exit(1) }
