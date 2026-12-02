import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { loadEnv } from 'vite'
import { type SiteContent, pages } from '../src/content'
import { JSDOM } from 'jsdom'
import { createHash } from 'node:crypto'
import { impressum } from '../src/content'

test('all public routes contain prerendered content and Croatian metadata', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  for (const page of [...pages, ...(content.posts?.length ? [{ path: '/blog/' }] : []), ...(content.posts || []).map(post => ({ path: `/blog/${post.slug.current}/` }))]) {
    const html = await readFile(`dist${page.path}index.html`, 'utf8')
    assert.match(html, /<html lang="hr">/)
    assert.match(html, /<h1>/)
    assert.match(html, /window\.__NEUROZONE__=/)
    assert.match(html, /<link rel="canonical"/)
    assert.match(html, /<meta name="description"/)
    assert.doesNotMatch(html, /<!--page-(html|meta|data)-->/)
  }
})

test('preview is not indexed or preloaded with draft data; fixtures are not deployed', async () => {
  const html = await readFile('dist/preview/index.html', 'utf8')
  assert.match(html, /noindex,nofollow/)
  assert.doesNotMatch(html, /window\.__NEUROZONE__=/)
  await assert.rejects(access('dist/tests/preview.html'))
  const headers = await readFile('dist/_headers', 'utf8')
  assert.match(headers, /frame-ancestors 'self'/)
  const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
  const studioOrigin = env.VITE_STUDIO_ORIGIN || 'http://localhost:3333'
  const ancestors = headers.match(/frame-ancestors ([^;]+)/)?.[1].split(' ') || []
  assert.ok(ancestors.includes(studioOrigin), 'Studio must be permitted to frame previews')
  assert.ok(!ancestors.includes('*'), 'Preview embedding must not allow arbitrary sites')
  if (new URL(studioOrigin).hostname.endsWith('.sanity.studio')) {
    assert.ok(ancestors.includes('https://www.sanity.io'), 'Sanity Dashboard must be permitted as an outer frame')
    assert.ok(ancestors.includes('https://sanity.io'), 'Sanity Dashboard alternate hostname must be permitted')
  }
  assert.match(headers, /\/build-status.json/)
  assert.match(headers, /Cache-Control: no-store/)
})

test('unconfigured production launch fails rather than publishing demo content', () => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/content.ts'], {
    encoding: 'utf8',
    env: { ...process.env, VITE_SANITY_PROJECT_ID: '', ALLOW_PLACEHOLDER_CONTENT: 'false' },
  })
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /Sanity project is required/)
})


test('public Blog routes and links follow published post availability', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  for (const page of pages) {
    const html = await readFile(`dist${page.path}index.html`, 'utf8')
    if (content.posts?.length) assert.match(html, /href="\/blog\/"/)
    else assert.doesNotMatch(html, /href="\/blog\/"/)
  }
  if (content.posts?.length) {
    assert.match(sitemap, /<loc>[^<]+\/blog\/<\/loc>/)
    await access('dist/blog/index.html')
  } else {
    assert.doesNotMatch(sitemap, /\/blog\//)
    await assert.rejects(access('dist/blog'))
  }
})

test('built pages include SEO data, consent scripts, responsive images, and working contact links', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  const headers = await readFile('dist/_headers', 'utf8')
  assert.match(headers, /X-Frame-Options: SAMEORIGIN/)
  assert.match(headers, /\/preview\/\*\n  ! X-Frame-Options/)
  const scriptPolicy = headers.match(/script-src ([^;]+)/)![1]
  assert.doesNotMatch(scriptPolicy, /unsafe-inline/)
  assert.match(scriptPolicy, /https:\/\/\*\.googletagmanager.com/)
  const routes = [...pages.map(page => ({ ...page, document: content[page.id] })), { ...impressum, document: impressum }]

  for (const page of routes) {
    const html = await readFile(`dist${page.path}index.html`, 'utf8')
    const document = new JSDOM(html).window.document
    assert.equal(document.querySelectorAll('h1').length, 1, page.path)
    assert.equal(document.title, page.document.title)
    assert.equal(document.querySelector('meta[name="description"]')?.getAttribute('content'), page.document.description)
    for (const [property, expected] of Object.entries({ title: page.document.title, description: page.document.description, type: 'website', locale: 'hr_HR' })) {
      assert.equal(document.querySelector(`meta[property="og:${property}"]`)?.getAttribute('content'), expected)
    }
    assert.equal(document.querySelector('meta[property="og:url"]')?.getAttribute('content'), document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
    const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!)
    assert.ok(schema['@graph'].some((entity: { '@type': string }) => entity['@type'] === 'Physiotherapy'))
    assert.equal(schema['@graph'].some((entity: { '@type': string }) => entity['@type'] === 'Person'), page.id === 'about')
    assert.doesNotMatch(html, /\[UPISATI|Obrazac je u pripremi|href="\/(?:bobath-terapija|pnf-terapija|neuroloska-rehabilitacija-u-kuci)\//)
    const scripts = [...document.head.querySelectorAll('script')]
    assert.match(scripts[0].textContent!, /consent', 'default'/)
    assert.match(scripts[1].textContent!, /consent', 'update'/)
    assert.match(scripts[2].getAttribute('src')!, /gtm\.js\?id=GTM-WZMZQQDC/)
    for (const script of document.querySelectorAll('script:not([src]):not([type="application/ld+json"])')) {
      const hash = createHash('sha256').update(script.textContent!).digest('base64')
      assert.ok(scriptPolicy.includes(`'sha256-${hash}'`), `Missing CSP hash on ${page.path}`)
    }
    for (const image of document.querySelectorAll('img')) {
      assert.ok(Number(image.getAttribute('width')) > 0, `Missing width on ${page.path}`)
      assert.ok(Number(image.getAttribute('height')) > 0, `Missing height on ${page.path}`)
      assert.ok(image.getAttribute('alt')?.trim(), `Missing alt on ${page.path}`)
      if (!image.closest('.brand')) {
        assert.ok(image.getAttribute('srcset'))
        assert.ok(image.getAttribute('sizes'))
        assert.match(image.src, /\.webp|auto=format/)
      }
    }
    const firstPhoto = document.querySelector('.photo img')
    if (firstPhoto) {
      assert.equal(firstPhoto.getAttribute('fetchPriority'), 'high')
      assert.notEqual(firstPhoto.getAttribute('loading'), 'lazy')
    }
    assert.ok(document.querySelector('.quick-contact a[href="tel:+385955931871"]'))
    assert.ok(document.querySelector('.quick-contact a[href="https://wa.me/385955931871"]'))
    assert.ok(document.querySelector('footer a[href="/impressum/"]'))
    assert.match(document.querySelector('footer')!.textContent!, /Đakovo, Osijek i okolica · 095 593 1871/)
  }

  const services = new JSDOM(await readFile('dist/usluge/index.html', 'utf8')).window.document
  assert.deepEqual([...services.querySelectorAll('.service-row h2')].map(heading => heading.textContent), content.services.services!.map(service => service.title))
  assert.deepEqual([...services.querySelectorAll('.service-row > div')].map(section => [...section.querySelectorAll('p')].map(paragraph => paragraph.textContent).join('\n\n')), content.services.services!.map(service => service.description.split(/\n\s*\n/).filter(Boolean).join('\n\n')))
})

test('robots, sitemap, and 404 contain the requested values', async () => {
  assert.equal(await readFile('dist/robots.txt', 'utf8'), 'User-agent: *\nDisallow: /preview/\nDisallow: /api/\nDisallow: /cdn-cgi/\n\nSitemap: https://neurozone.hr/sitemap.xml\n')
  const sitemap = new JSDOM(await readFile('dist/sitemap.xml', 'utf8'), { contentType: 'text/xml' }).window.document
  for (const page of [...pages, impressum]) assert.ok([...sitemap.querySelectorAll('loc')].some(location => location.textContent === `https://neurozone.hr${page.path}`))
  for (const entry of sitemap.querySelectorAll('url')) assert.ok(Number.isFinite(Date.parse(entry.querySelector('lastmod')!.textContent!)))
  const notFound = new JSDOM(await readFile('dist/404.html', 'utf8')).window.document
  assert.equal(notFound.title, 'Stranica nije pronađena — Neurozone')
  assert.match(notFound.querySelector('meta[name="robots"]')!.getAttribute('content')!, /noindex/)
})
