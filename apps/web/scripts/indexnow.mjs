import { existsSync, readdirSync } from 'node:fs'
import { SITE, SITE_READY } from '../lib/site.ts'

const RECENT_DAYS = 7
const KEY_FILE = /^[0-9a-f]{32}\.txt$/

const submitAll = process.argv.includes('--all')
const publicDir = new URL('../public/', import.meta.url)
const [keyFile, ...otherKeyFiles] = existsSync(publicDir)
  ? readdirSync(publicDir).filter((name) => KEY_FILE.test(name))
  : []

if (!keyFile) {
  console.log('No IndexNow key in apps/web/public (scripts/setup.sh writes one): nothing submitted')
  process.exit(0)
}
if (otherKeyFiles.length) {
  throw new Error(`apps/web/public holds several IndexNow keys: ${[keyFile, ...otherKeyFiles]}`)
}
if (!SITE_READY) {
  console.log('SITE still holds a placeholder, so every page is noindex: nothing submitted')
  process.exit(0)
}

const key = keyFile.replace(/\.txt$/, '')
const keyLocation = `${SITE.url}/${keyFile}`

async function read(url) {
  const response = await fetch(url, { headers: { 'cache-control': 'no-cache' } })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.text()
}

if ((await read(keyLocation)).trim() !== key) {
  throw new Error(`${keyLocation} does not hold the IndexNow key`)
}

const since = Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000
const urls = [...(await read(`${SITE.url}/sitemap.xml`)).matchAll(/<url>([\s\S]*?)<\/url>/g)]
  .map(([, entry]) => ({
    loc: entry.match(/<loc>([^<]+)<\/loc>/)?.[1].trim(),
    lastmod: entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1].trim(),
  }))
  .filter(({ loc, lastmod }) => loc && (submitAll || (lastmod && Date.parse(lastmod) >= since)))
  .map(({ loc }) => loc)

if (!urls.length) {
  console.log(`No URL modified in the last ${RECENT_DAYS} days: nothing submitted`)
  process.exit(0)
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE.url).host, key, keyLocation, urlList: urls }),
})

console.log(`IndexNow answered ${response.status} for ${urls.length} URL(s)`)
for (const url of urls) console.log(`  ${url}`)

if (response.status !== 200 && response.status !== 202) {
  console.log(await response.text())
  process.exit(1)
}
