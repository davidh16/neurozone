import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { loadEnv } from 'vite'
import { type SiteContent, pages } from '../src/content'
import { JSDOM } from 'jsdom'
import { createHash } from 'node:crypto'
import { impressum } from '../src/content'
import { landingRoutes, landingBreadcrumbs } from '../src/landing-pages'
import { splitAboutParagraphs } from '../scripts/split-about-paragraphs'
import source from '../scripts/seo-round-two.json'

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
    assert.doesNotMatch(html, /\[UPISATI|Obrazac je u pripremi/)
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
    const footerContact = document.querySelector('.footer-contact')!
    assert.equal(footerContact.querySelector('a[href="tel:+385955931871"]')?.textContent, '095 593 1871')
    assert.deepEqual([...footerContact.querySelectorAll('li')].map(item => item.textContent?.trim()),
      ['095 593 1871', 'Đakovo, Osijek i okolica', ...(content.contact.footerText ? [content.contact.footerText.trim()] : [])])
  }

  const services = new JSDOM(await readFile('dist/usluge/index.html', 'utf8')).window.document
  assert.deepEqual([...services.querySelectorAll('.service-row h2')].map(heading => heading.textContent), content.services.services!.map(service => service.title))
  assert.deepEqual([...services.querySelectorAll('.service-row > div')].map(section => [...section.querySelectorAll('p')].map(paragraph => paragraph.textContent).join('\n\n')), content.services.services!.map(service => service.description.split(/\n\s*\n/).filter(Boolean).join('\n\n')))
})

test('robots, sitemap, and 404 contain the requested values', async () => {
  assert.equal(await readFile('dist/robots.txt', 'utf8'), 'User-agent: *\nDisallow: /preview/\nDisallow: /api/\nDisallow: /cdn-cgi/\n\nSitemap: https://neurozone.hr/sitemap.xml\n')
  const sitemap = new JSDOM(await readFile('dist/sitemap.xml', 'utf8'), { contentType: 'text/xml' }).window.document
  for (const page of [...pages, impressum, ...landingRoutes]) assert.ok([...sitemap.querySelectorAll('loc')].some(location => location.textContent === `https://neurozone.hr${page.path}`))
  for (const entry of sitemap.querySelectorAll('url')) assert.ok(Number.isFinite(Date.parse(entry.querySelector('lastmod')!.textContent!)))
  const notFound = new JSDOM(await readFile('dist/404.html', 'utf8')).window.document
  assert.equal(notFound.title, 'Stranica nije pronađena — Neurozone')
  assert.match(notFound.querySelector('meta[name="robots"]')!.getAttribute('content')!, /noindex/)
})

test('landing pages ship with the supplied text, linked breadcrumbs, and matching structured data', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  const home = new JSDOM(await readFile('dist/index.html', 'utf8')).window.document
  const headScripts = [...home.head.querySelectorAll('script')].slice(0, 3).map(script => script.outerHTML)
  const review = process.env.PREVIEW_SEO_ROUND_TWO === 'true' || !process.env.VITE_SANITY_PROJECT_ID && !loadEnv('', process.cwd(), '').VITE_SANITY_PROJECT_ID
  const gatheredPaths = new Set<string>()
  const headings = new Set<string>()
  const titles = new Set<string>()
  const expectedPaths = [...pages, impressum, ...landingRoutes, ...(content.posts?.length ? [{ path: '/blog/' }] : []), ...(content.posts || []).map(post => ({ path: `/blog/${post.slug.current}/` }))]
  for (const { path } of expectedPaths) {
    const document = new JSDOM(await readFile(`dist${path}index.html`, 'utf8')).window.document
    const heading = document.querySelector('h1')!.textContent!
    assert.ok(!headings.has(heading), `Duplicate H1: ${path}`)
    assert.ok(!titles.has(document.title), `Duplicate title: ${path}`)
    headings.add(heading)
    titles.add(document.title)
    const graph = JSON.parse(document.querySelector('script[data-structured-data]')!.textContent!)['@graph']
    assert.ok(!graph.some((entity: { '@type': string }) => entity['@type'] === 'FAQPage'), path)
    for (const anchor of document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')) {
      const target = new URL(anchor.getAttribute('href')!, 'https://neurozone.hr')
      assert.ok(target.pathname.endsWith('/'), `Missing trailing slash on ${path}: ${target.pathname}`)
      assert.equal(anchor.target, '', path)
      assert.ok(!anchor.relList.contains('nofollow'), path)
      gatheredPaths.add(target.pathname)
      if (target.hash) {
        const destination = new JSDOM(await readFile(`dist${target.pathname}index.html`, 'utf8')).window.document
        assert.ok(destination.getElementById(decodeURIComponent(target.hash.slice(1))), `Missing anchor ${target.href}`)
        destination.defaultView?.close()
      }
    }
    for (const route of landingRoutes) {
      assert.ok(document.querySelector(`footer a[href="${route.path}"]`), `Missing footer link to ${route.path} on ${path}`)
    }
    const route = landingRoutes.find(candidate => candidate.path === path)
    if (!route) {
      document.defaultView?.close()
      continue
    }

    const landing = content.landingPages?.[route.id]
    assert.ok(landing, path)
    const canonical = `https://neurozone.hr${path}`
    assert.equal(document.querySelectorAll('h1').length, 1, path)
    assert.equal(heading, landing.heading)
    assert.equal(document.title, landing.title)
    assert.equal(document.querySelector('meta[name="description"]')?.getAttribute('content'), landing.description)
    assert.equal(document.querySelector('link[rel="canonical"]')?.getAttribute('href'), canonical)
    for (const [property, value] of Object.entries({ title: landing.title, description: landing.description, url: canonical, type: 'website', locale: 'hr_HR', image: 'https://neurozone.hr/images/neurozone-og.png', 'image:width': '1200', 'image:height': '630' })) {
      assert.equal(document.querySelector(`meta[property="og:${property}"]`)?.getAttribute('content'), value)
    }
    assert.deepEqual([...document.head.querySelectorAll('script')].slice(0, 3).map(script => script.outerHTML), headScripts)
    assert.equal(document.querySelector(`main a[href="${path}"]`), null)
    assert.equal(document.querySelector('main img'), null)
    const breadcrumbs = [...document.querySelectorAll('nav[aria-label="Putanja"] li')]
    const expectedBreadcrumbs = landingBreadcrumbs(route)
    assert.deepEqual(breadcrumbs.map(crumb => crumb.textContent), expectedBreadcrumbs.map(crumb => crumb.label))
    assert.deepEqual(breadcrumbs.map(crumb => crumb.querySelector('a')?.getAttribute('href')), [...expectedBreadcrumbs.slice(0, -1).map(crumb => crumb.path), undefined])
    assert.deepEqual(graph.find((entity: { '@type': string }) => entity['@type'] === 'BreadcrumbList').itemListElement,
      expectedBreadcrumbs.map((crumb, crumbIndex) => ({ '@type': 'ListItem', name: crumb.label, item: `https://neurozone.hr${crumb.path}`, position: crumbIndex + 1 })))
    assert.equal(graph.find((entity: { '@type': string }) => entity['@type'] === 'WebPage').dateModified, document.querySelector('.landing-author time')?.getAttribute('datetime'))
    const inquiry = 'inquiry' in route ? `?usluga=${route.inquiry}` : ''
    assert.ok(document.querySelector(`.landing-actions a[href="/kontakt/${inquiry}#obrazac"]`))
    if (review) {
      const supplied = source.pages[route.path]
      assert.equal(landing.heading, supplied.heading)
      assert.equal(landing.title, supplied.title)
      assert.equal(landing.description, supplied.description)
      const normalize = (value: string) => value.replace(/\s+/gu, ' ').trim()
      const expectedText = supplied.markdown
        .replace(/^\|[- |]+$/gm, '')
        .replace(/^> ?/gm, '')
        .replace(/^(?:#{1,3} |- )/gm, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replaceAll('**', '')
        .replaceAll('|', ' ')
        .replace('{datum objave}', document.querySelector('.landing-author time')!.textContent!)
      const actualText = [...document.querySelectorAll('.landing-page h1, .landing-copy h2, .landing-copy h3, .landing-copy p, .landing-copy li, .landing-copy th, .landing-copy td, .landing-copy aside > strong')]
        .map(element => element.textContent).join(' ')
      const actualWords = normalize(actualText).split(' ')
      const expectedWords = normalize(expectedText).split(' ')
      const mismatch = expectedWords.findIndex((word, wordIndex) => actualWords[wordIndex] !== word)
      assert.equal(mismatch, -1, `${path}: ${actualWords.slice(mismatch, mismatch + 8).join(' ')} differs from ${expectedWords.slice(mismatch, mismatch + 8).join(' ')}`)
      assert.equal(actualWords.length, expectedWords.length, path)
      const expectedLinks = [...supplied.markdown.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(match => [match[1], match[2]])
      const pageLinks = [...document.querySelectorAll('.landing-copy a:not(.button)')].map(anchor => [anchor.textContent, anchor.getAttribute('href')])
      assert.deepEqual(pageLinks, expectedLinks, path)
    }
    document.defaultView?.close()
  }
  assert.deepEqual([...gatheredPaths].sort(), expectedPaths.map(page => page.path).sort())
  assert.ok(home.querySelector('.coverage-section a[href="/fizioterapija-u-kuci-djakovo/"]'))
  const linkLabels = (document: Document, selector: string) =>
    [...document.querySelectorAll(selector)].map(link => link.textContent?.trim())
  assert.deepEqual(linkLabels(home, '#nav-services[hidden] a'), ['PNF terapija', 'Bobath terapija', 'Neurološka rehabilitacija u kući'])
  assert.equal(home.querySelector('header .nav-group > a[href="/usluge/"]')?.textContent, 'Usluge')
  assert.deepEqual(linkLabels(home, '#nav-coverage[hidden] a'), ['Fizioterapija u kući Osijek', 'Fizioterapija u kući Đakovo'])
  assert.deepEqual(linkLabels(home, '.footer-groups nav[aria-label="Usluge"] a'),
    ['PNF terapija', 'Bobath terapija', 'Neurološka rehabilitacija u kući', 'Rehabilitacija nakon ozljede mozga', 'Rehabilitacija nakon moždanog udara'])
  assert.deepEqual(linkLabels(home, '.footer-groups nav[aria-label="Gdje dolazim"] a'), linkLabels(home, '#nav-coverage a'))
  assert.deepEqual(linkLabels(home, '.footer-groups nav[aria-label="Korisno"] a'), ['Česta pitanja', 'Fizioterapija u kući: HZZO ili privatno'])
  assert.equal(home.querySelector('.footer-groups h1, .footer-groups h2, .footer-groups h3, .socials:empty'), null)
  const contact = new JSDOM(await readFile('dist/kontakt/index.html', 'utf8')).window.document
  assert.ok(contact.querySelector('.contact-details + .coverage-section + #obrazac'))
  assert.equal(contact.querySelector('.coverage-section a[href="/kontakt/"]'), null)
  const services = new JSDOM(await readFile('dist/usluge/index.html', 'utf8')).window.document
  assert.equal(services.title, 'Usluge fizioterapije u kući | Neurozone')
  assert.ok(services.querySelector('a[href="/kontakt/?usluga=neuroloska#obrazac"]'))
  assert.deepEqual(linkLabels(home, '.service-card a'), ['Neurološka rehabilitacija u kući', 'Bobath koncept', 'PNF'])
  assert.deepEqual([...home.querySelectorAll('.service-card h3 > a')].map(link => link.getAttribute('href')),
    ['/neuroloska-rehabilitacija-u-kuci/', '/bobath-terapija/', '/pnf-terapija/'])
  assert.equal(home.querySelector('.service-card p a, .service-card a a, .service-card .card-link a'), null)
  assert.deepEqual(linkLabels(home, '.text-link .text-link-label'), ['Više o Zvonimiru', 'Sve usluge'])
  assert.equal(services.querySelectorAll('.text-link .text-link-label').length, 6)
})

test('the FAQ builds all fourteen questions and answers in closed details', async () => {
  const faq = new JSDOM(await readFile('dist/cesta-pitanja/index.html', 'utf8')).window.document
  const questions = [...faq.querySelectorAll('details.landing-question')]
  assert.equal(questions.length, 14)
  assert.equal(faq.querySelectorAll('.landing-copy h3').length, 14)
  for (const question of questions) {
    assert.ok(question.querySelector(':scope > summary > h3')?.textContent?.trim())
    assert.ok(question.querySelector(':scope > .landing-answer > p')?.textContent?.trim())
    assert.equal(question.hasAttribute('open'), false)
  }
  const otherPage = new JSDOM(await readFile('dist/fizioterapija-u-kuci-hzzo-ili-privatno/index.html', 'utf8')).window.document
  assert.equal(otherPage.querySelector('details.landing-question'), null)
})

test('About renders the stored paragraphs and retains the rich-text links', async () => {
  const { about } = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  const document = new JSDOM(await readFile('dist/o-meni/index.html', 'utf8')).window.document
  assert.deepEqual([...document.querySelectorAll('.about-intro p.lead')].map(paragraph => paragraph.textContent),
    about.intro.split(/\n\s*\n/).filter(Boolean))
  assert.equal(document.querySelectorAll('.story-section .prose > p').length, about.bodyRich?.length || about.body.split(/\n\s*\n/).filter(Boolean).length)
  if (!about.bodyRich || !about.intro.includes('Za mnoge osobe, osobito one sa smanjenom pokretljivošću')) return

  const split = splitAboutParagraphs(about)
  const normalize = (value: string) => value.replace(/\s+/gu, ' ').trim()
  assert.equal(normalize(split.intro), normalize(about.intro))
  assert.equal(split.intro.split(/\n\s*\n/).length, 3)
  assert.equal(split.bodyRich.length, 3)
  assert.deepEqual(splitAboutParagraphs(split), split)
  const toTextAndMarks = (paragraphs: typeof split.bodyRich) => paragraphs.flatMap(paragraph =>
    paragraph.children.flatMap(span => Array.from(String(span.text)).filter(character => !/\s/u.test(character)).map(character => [character, span.marks])))
  assert.deepEqual(toTextAndMarks(split.bodyRich), toTextAndMarks(about.bodyRich))
  assert.deepEqual([...document.querySelectorAll('.story-section .prose a')].map(link => link.getAttribute('href')),
    ['/neuroloska-rehabilitacija-u-kuci/', '/fizioterapija-u-kuci-djakovo/', '/bobath-terapija/', '/pnf-terapija/'])
})
