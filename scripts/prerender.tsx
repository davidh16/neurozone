import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { loadEnv } from 'vite'
import { blogPath } from '../src/blog'
import { App } from '../src/App'
import { pages, type SiteContent } from '../src/content'

const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
const siteUrl = new URL(env.SITE_URL || 'https://neurozone.hr').origin
const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
const revisions = JSON.parse(await readFile('src/generated/revisions.json', 'utf8'))
const template = await readFile('dist/index.html', 'utf8')
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const serialized = JSON.stringify(content).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029')
const placeholder = pages.some(page => content[page.id].isPlaceholder !== false)
const routes = [
  ...pages.map(page => ({ ...page, document: content[page.id], post: undefined })),
  ...(content.posts?.length ? [{ id: 'blog' as const, path: blogPath, document: { title: 'Blog | Neurozone', description: 'Tekstovi o fizioterapiji, pokretu i zdravlju.' }, post: undefined }] : []),
  ...(content.posts || []).map(post => ({ id: 'blog' as const, path: `/blog/${post.slug.current}/`, document: { title: `${post.title} | Neurozone`, description: post.excerpt }, post })),
]
for (const page of routes) {
  const document = page.document
  const canonical = `${siteUrl}${page.path}`
  const metadata = `<meta name="description" content="${escape(document.description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="${page.post ? 'article' : 'website'}"><meta property="og:locale" content="hr_HR"><meta property="og:title" content="${escape(document.title)}"><meta property="og:description" content="${escape(document.description)}"><meta property="og:url" content="${canonical}">${placeholder ? '<meta name="robots" content="noindex,nofollow">' : ''}`
  const html = template.replace(/<title>.*?<\/title>/, `<title>${escape(document.title)}</title>`).replace('<!--page-meta-->', metadata).replace('<!--page-html-->', renderToString(<App content={content} page={page.id} post={page.post} />)).replace('<!--page-data-->', `<script>window.__NEUROZONE__=${serialized}</script>`)
  const directory = `dist${page.path}`
  await mkdir(directory, { recursive: true })
  await writeFile(`${directory}index.html`, html)
}
await mkdir('dist/preview', { recursive: true })
await writeFile('dist/preview/index.html', template.replace('<!--page-meta-->', '<meta name="robots" content="noindex,nofollow">'))
await writeFile('dist/404.html', template.replace('<!--page-meta-->', '<meta name="robots" content="noindex,nofollow">').replace('<!--page-html-->', renderToString(<App content={content} />)).replace('<!--page-data-->', `<script>window.__NEUROZONE__=${serialized}</script>`))
await writeFile('dist/robots.txt', placeholder ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nDisallow: /preview/\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`)
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(page => `<url><loc>${siteUrl}${page.path}</loc></url>`).join('')}</urlset>`)
const studioOrigin = env.VITE_STUDIO_ORIGIN || 'http://localhost:3333'
if (new URL(studioOrigin).origin !== studioOrigin) throw new Error('VITE_STUDIO_ORIGIN must be an exact origin without a trailing slash.')
// Sanity hosts the Studio inside Dashboard; CSP checks every ancestor frame.
const studioAncestors = new URL(studioOrigin).hostname.endsWith('.sanity.studio')
  ? `${studioOrigin} https://www.sanity.io https://sanity.io`
  : studioOrigin
await writeFile('dist/_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' https://cdn.sanity.io data:; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; frame-ancestors 'self' ${studioAncestors}; base-uri 'self'; form-action 'self'\n/preview/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n`)
console.log('Public pages, blog, draft preview, 404, sitemap and security headers generated.')
await writeFile('dist/build-status.json', JSON.stringify({ builtAt: new Date().toISOString(), revisions }))
await writeFile('dist/_headers', `\n/build-status.json\n  Access-Control-Allow-Origin: ${studioOrigin}\n  Cache-Control: no-store\n`, { flag: 'a' })
