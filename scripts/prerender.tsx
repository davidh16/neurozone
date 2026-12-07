import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { renderToString } from 'react-dom/server'
import { loadEnv } from 'vite'
import { blogPath } from '../src/blog'
import { App } from '../src/App'
import { impressum, pages, type SiteContent } from '../src/content'
import { landingRoutes } from '../src/landing-pages'
import { sharingImage, structuredData } from '../src/seo'
import { sitemapContentVersion } from './sitemap-version'
import sitemapRelease from './sitemap-release.json'

const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
const siteUrl = new URL(env.SITE_URL || 'https://neurozone.hr').origin
const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
const revisions = JSON.parse(await readFile('src/generated/revisions.json', 'utf8'))
const modifiedAtByDocument = JSON.parse(await readFile('src/generated/modified.json', 'utf8')) as Record<string, string>
const template = await readFile('dist/index.html', 'utf8')
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const serialized = JSON.stringify(content).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029')
const placeholder = env.PREVIEW_SEO_ROUND_TWO === 'true' || pages.some(page => content[page.id].isPlaceholder !== false)
const codePaths = ['src', 'scripts', 'public', 'index.html']
const uncommittedCode = execFileSync('git', ['status', '--porcelain', '--', ...codePaths], { encoding: 'utf8' }).trim()
const [codeCommit, committedCodeDate] = execFileSync('git', ['log', '-1', '--format=%H %cI', '--', ...codePaths], { encoding: 'utf8' }).trim().split(' ')
const codeModifiedAt = new Date(uncommittedCode ? Date.now() : committedCodeDate).toISOString()
const scriptHashes = new Set<string>()
const sharingImageMetadata = [
  `<meta property="og:image" content="${sharingImage.url}">`,
  `<meta property="og:image:width" content="${sharingImage.width}">`,
  `<meta property="og:image:height" content="${sharingImage.height}">`,
].join('')
const routes = [
  ...pages.map(page => ({ ...page, document: content[page.id], post: undefined, landing: undefined })),
  { ...impressum, document: impressum, post: undefined, landing: undefined },
  ...landingRoutes.flatMap(route => {
    const document = content.landingPages?.[route.id]
    return document ? [{ ...route, document, post: undefined, landing: { route, document, coverage: content.contact.coverage, origin: siteUrl } }] : []
  }),
  ...(content.posts?.length ? [{ id: 'blog' as const, path: blogPath, document: { title: 'Blog | Neurozone', description: 'Tekstovi o fizioterapiji, pokretu i zdravlju.' }, post: undefined, landing: undefined }] : []),
  ...(content.posts || []).map(post => ({ id: 'blog' as const, path: `/blog/${post.slug.current}/`, document: { title: `${post.title} | Neurozone`, description: post.excerpt }, post, landing: undefined })),
]

for (const page of routes) {
  const document = page.document
  const canonical = `${siteUrl}${page.path}`
  const schema = JSON.stringify(structuredData(page.id === 'about', page.landing)).replaceAll('<', '\\u003c')
  const metadata = `<meta name="description" content="${escape(document.description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:locale" content="hr_HR"><meta property="og:title" content="${escape(document.title)}"><meta property="og:description" content="${escape(document.description)}"><meta property="og:url" content="${canonical}">${sharingImageMetadata}<script type="application/ld+json" data-structured-data>${schema}</script>${placeholder ? '<meta name="robots" content="noindex,nofollow">' : ''}`
  const html = template.replace(/<title>.*?<\/title>/, `<title>${escape(document.title)}</title>`).replace('<!--page-meta-->', metadata).replace('<!--page-html-->', renderToString(<App content={content} page={page.id} post={page.post} />)).replace('<!--page-data-->', `<script>window.__NEUROZONE__=${serialized}</script>`)
  const directory = `dist${page.path}`
  await mkdir(directory, { recursive: true })
  await writeFile(`${directory}index.html`, html)
  collectScriptHashes(html)
}

const previewHtml = template.replace('<!--page-meta-->', '<meta name="robots" content="noindex,nofollow">')
await mkdir('dist/preview', { recursive: true })
await writeFile('dist/preview/index.html', previewHtml)
collectScriptHashes(previewHtml)
const notFoundHtml = template.replace(/<title>.*?<\/title>/, '<title>Stranica nije pronađena — Neurozone</title>').replace('<!--page-meta-->', `<meta name="robots" content="noindex,nofollow"><script type="application/ld+json" data-structured-data>${JSON.stringify(structuredData())}</script>`).replace('<!--page-html-->', renderToString(<App content={content} />)).replace('<!--page-data-->', `<script>window.__NEUROZONE__=${serialized}</script>`)
await writeFile('dist/404.html', notFoundHtml)
collectScriptHashes(notFoundHtml)
await writeFile('dist/robots.txt', `User-agent: *\nDisallow: /preview/\nDisallow: /api/\nDisallow: /cdn-cgi/\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
const contentModifiedAt = Object.values(modifiedAtByDocument).filter(date => Number.isFinite(Date.parse(date)))
const sitemapReleaseCommit = execFileSync('git', ['log', '-1', '--format=%H', '--', 'scripts/sitemap-release.json'], { encoding: 'utf8' }).trim()
const useReleaseDate = (sitemapReleaseCommit === codeCommit || (!sitemapReleaseCommit && !env.CF_PAGES))
  && sitemapRelease.contentVersions.includes(sitemapContentVersion(revisions, content.about))
const siteModifiedAt = useReleaseDate
  ? sitemapRelease.lastModified
  : [codeModifiedAt, ...contentModifiedAt].sort((firstDate, secondDate) => Date.parse(secondDate) - Date.parse(firstDate))[0]
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(page => `<url><loc>${escape(`${siteUrl}${page.path}`)}</loc><lastmod>${page.landing?.document.modifiedDate || siteModifiedAt}</lastmod></url>`).join('')}</urlset>`)
const studioOrigin = env.VITE_STUDIO_ORIGIN || 'http://localhost:3333'

if (new URL(studioOrigin).origin !== studioOrigin) throw new Error('VITE_STUDIO_ORIGIN must be an exact origin without a trailing slash.')

const studioAncestors = new URL(studioOrigin).hostname.endsWith('.sanity.studio')
  ? `${studioOrigin} https://www.sanity.io https://sanity.io`
  : studioOrigin
const scriptSources = `'self' ${[...scriptHashes].join(' ')} https://challenges.cloudflare.com https://*.googletagmanager.com`
const securityPolicy = `default-src 'self'; script-src ${scriptSources}; style-src 'self' 'unsafe-inline'; img-src 'self' https://cdn.sanity.io data: https://*.google-analytics.com https://*.googletagmanager.com; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com; frame-src https://challenges.cloudflare.com; frame-ancestors 'self' ${studioAncestors}; base-uri 'self'; form-action 'self'`

if (`  Content-Security-Policy: ${securityPolicy}`.length > 2000) throw new Error('The CSP header exceeds the Cloudflare Pages line limit.')

await writeFile('dist/_headers', `/*\n  X-Frame-Options: SAMEORIGIN\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: ${securityPolicy}\n/preview/*\n  ! X-Frame-Options\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n`)
console.log('Public pages, blog, draft preview, 404, sitemap and security headers generated.')
await writeFile('dist/build-status.json', JSON.stringify({ builtAt: new Date().toISOString(), revisions }))
await writeFile('dist/_headers', `\n/build-status.json\n  Access-Control-Allow-Origin: ${studioOrigin}\n  Cache-Control: no-store\n`, { flag: 'a' })

function collectScriptHashes(html: string) {
  for (const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc\s*=/.test(script[1]) || /application\/ld\+json/.test(script[1])) continue
    scriptHashes.add(`'sha256-${createHash('sha256').update(script[2]).digest('base64')}'`)
  }
}
