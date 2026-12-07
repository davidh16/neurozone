import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { act, createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { test } from 'node:test'
import { JSDOM } from 'jsdom'
import { App } from '../src/App'
import { ContactForm } from '../src/ContactForm'
import { CookieConsent, analyticsConsentKey } from '../src/CookieConsent'
import { seoLandingDocuments } from '../scripts/seo-round-two'
import { landingRoutes } from '../src/landing-pages'
import { structuredData } from '../src/seo'
import { demoContent } from '../src/demo-content'
import { imageDimensions, imageUrl, normalizePage, pageFromPath } from '../src/content'

test('new page headings preserve previous headings and existing introductory text', () => {
  const content = structuredClone(demoContent)
  content.about = normalizePage({ ...content.about, heading: 'Zvonimir Novoselić, fizioterapeut', subheading: 'Kako je nastao Neurozone?' }, content.about)
  content.contact = normalizePage({ ...content.contact, heading: 'Kontakt i naručivanje', subheading: 'Prvi korak prema rehabilitaciji počinje razgovorom.' }, content.contact)
  for (const page of ['about', 'contact'] as const) {
    const document = new JSDOM(renderToString(createElement(App, { content, page }))).window.document
    assert.equal(document.querySelectorAll('h1').length, 1)
    assert.equal(document.querySelector('h1')!.textContent, content[page].heading)
    assert.equal(document.querySelector('h1')!.nextElementSibling!.tagName, page === 'about' ? 'H2' : 'P')
    assert.equal(document.querySelector('h1')!.nextElementSibling!.textContent, content[page].subheading)
    assert.ok(document.querySelector('main')!.textContent!.includes(content[page].intro))
    assert.ok(document.querySelector('main')!.textContent!.includes(content[page].sectionHeading))
  }
})

test('Impressum has one heading, legal text, and a footer link outside the main menu', () => {
  assert.equal(pageFromPath('/impressum'), 'impressum')
  const document = new JSDOM(renderToString(createElement(App, { content: demoContent, page: 'impressum' }))).window.document
  assert.equal(document.querySelectorAll('h1').length, 1)
  assert.equal(document.querySelector('h1')?.textContent, 'Impressum')
  assert.match(document.querySelector('main')!.textContent!, /20720598703/)
  assert.match(document.querySelector('main')!.textContent!, /MBO 98770217/)
  assert.ok(document.querySelector('footer a[href="/impressum/"]'))
  assert.equal(document.querySelector('header a[href="/impressum/"]'), null)
})

test('service links use stable identifiers without changing service text', () => {
  const services = [{ _key: 'bobath', title: 'Bobath koncept', description: 'Izvorni Bobath opis.' }, { _key: 'pnf', title: 'PNF ', description: 'Izvorni PNF opis.' }]
  const document = new JSDOM(renderToString(createElement(App, { content: { ...demoContent, services: { ...demoContent.services, services } }, page: 'services' }))).window.document
  assert.ok(document.querySelector('a[href="/kontakt/?usluga=bobath#obrazac"]'))
  assert.ok(document.querySelector('a[href="/kontakt/?usluga=pnf#obrazac"]'))
  assert.deepEqual([...document.querySelectorAll('.service-row h2')].map(heading => heading.textContent), services.map(service => service.title))
  assert.deepEqual([...document.querySelectorAll('.service-row p')].map(paragraph => paragraph.textContent), services.map(service => service.description))
})

test('image variants preserve dimensions and request automatic CDN formats', () => {
  const photo = { alt: 'Terapija', asset: { _ref: 'image-abcdef-1600x900-jpg' } }
  assert.deepEqual(imageDimensions(photo), { width: 1600, height: 900 })
  const source = new URL(imageUrl(photo, 'project', 'production', 800))
  assert.equal(source.searchParams.get('w'), '800')
  assert.equal(source.searchParams.get('auto'), 'format')
  assert.equal(source.searchParams.get('fit'), 'max')
  assert.equal(imageUrl(demoContent.home.photo, '', '', 800), '/images/therapy-hero-800.webp')
})

test('head scripts deny consent first and restore only a valid saved choice before GTM', async () => {
  const template = await readFile('index.html', 'utf8')
  for (const savedConsent of [null, 'granted', 'denied', 'invalid']) {
    const dom = new JSDOM(template, { url: 'https://neurozone.hr/', runScripts: 'outside-only' })
    if (savedConsent) dom.window.localStorage.setItem(analyticsConsentKey, savedConsent)
    const scripts = [...dom.window.document.head.querySelectorAll('script')]
    assert.match(scripts[2].src, /GTM-WZMZQQDC/)
    dom.window.eval(scripts[0].textContent!)
    dom.window.eval(scripts[1].textContent!)
    const events = (dom.window as unknown as { dataLayer: IArguments[] }).dataLayer.map(event => Array.from(event))
    assert.equal(events[0][0], 'consent')
    assert.equal(events[0][1], 'default')
    assert.deepEqual(JSON.parse(JSON.stringify(events[0][2])), { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' })
    assert.equal(events.length, savedConsent === 'granted' || savedConsent === 'denied' ? 2 : 1)
    if (events.length === 2) assert.equal((events[1][2] as { analytics_storage: string }).analytics_storage, savedConsent)
    dom.window.close()
  }
})

test('consent controls accept, reopen, reject, and remember the choice', async () => {
  const dom = new JSDOM('<div id="root"></div><button id="settings">Postavke kolačića</button>', { url: 'https://neurozone.hr/', pretendToBeVisual: true })
  const { window } = dom
  const globals: Record<string, unknown> = {
    window, document: window.document, localStorage: window.localStorage, HTMLButtonElement: window.HTMLButtonElement,
    requestAnimationFrame: window.requestAnimationFrame.bind(window), IS_REACT_ACT_ENVIRONMENT: true,
  }
  const previousGlobals = Object.fromEntries(Object.keys(globals).map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]))
  for (const [name, globalValue] of Object.entries(globals)) Object.defineProperty(globalThis, name, { configurable: true, value: globalValue })
  const consentUpdates: unknown[][] = []
  Object.assign(window, { gtag: (...argumentsList: unknown[]) => consentUpdates.push(argumentsList) })
  const { createRoot } = await import('react-dom/client')
  const root = createRoot(window.document.getElementById('root')!)
  try {
    await act(async () => { root.render(createElement(CookieConsent)) })
    assert.ok(window.document.querySelector('.cookie-banner'))
    await act(async () => { (window.document.querySelector('.cookie-actions button') as HTMLButtonElement).click() })
    assert.equal(window.localStorage.getItem(analyticsConsentKey), 'granted')
    assert.equal(window.document.querySelector('.cookie-banner'), null)
    await act(async () => { window.document.getElementById('settings')!.dispatchEvent(new window.Event('neurozone:cookie-settings', { bubbles: true })) })
    assert.ok(window.document.querySelector('.cookie-banner'))
    await act(async () => { (window.document.querySelector('.cookie-actions button:last-child') as HTMLButtonElement).click() })
    assert.equal(window.localStorage.getItem(analyticsConsentKey), 'denied')
    assert.deepEqual(consentUpdates, [['consent', 'update', { analytics_storage: 'granted' }], ['consent', 'update', { analytics_storage: 'denied' }]])
    await act(async () => { root.render(null) })
    await act(async () => { root.render(createElement(CookieConsent)) })
    assert.equal(window.document.querySelector('.cookie-banner'), null)
  } finally {
    await act(async () => { root.unmount() })
    window.close()
    for (const [name, previousDescriptor] of Object.entries(previousGlobals)) {
      if (previousDescriptor) Object.defineProperty(globalThis, name, previousDescriptor)
      else Reflect.deleteProperty(globalThis, name)
    }
  }
})

test('contact form recognizes stable service identifiers', async () => {
  for (const [serviceId, serviceTitle] of [['bobath', 'Bobath koncept'], ['pnf', 'PNF'], ['neuroloska', 'Neurološka rehabilitacija u kući']]) {
    const dom = new JSDOM('<div id="root"></div>', { url: `https://neurozone.hr/kontakt/?usluga=${serviceId}` })
    const globals = { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true }
    const previousGlobals = Object.fromEntries(Object.keys(globals).map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]))
    for (const [name, globalValue] of Object.entries(globals)) Object.defineProperty(globalThis, name, { configurable: true, value: globalValue })
    const { createRoot } = await import('react-dom/client')
    const root = createRoot(dom.window.document.getElementById('root')!)
    try {
      await act(async () => { root.render(createElement(ContactForm, { preview: false, placeholder: true })) })
      assert.equal(dom.window.document.querySelector('textarea')?.value, `Zanima me usluga: ${serviceTitle}.\n\n`)
      assert.doesNotMatch(dom.window.document.body.textContent!, /Obrazac je u pripremi/)
    } finally {
      await act(async () => { root.unmount() })
      dom.window.close()
      for (const [name, previousDescriptor] of Object.entries(previousGlobals)) {
        if (previousDescriptor) Object.defineProperty(globalThis, name, previousDescriptor)
        else Reflect.deleteProperty(globalThis, name)
      }
    }
  }
})

test('landing page schema uses the content date and describes only applicable services', () => {
  for (const document of seoLandingDocuments('2026-12-07')) {
    const route = landingRoutes.find(candidate => candidate.id === document._id)!
    assert.equal(pageFromPath(route.path), document._id)
    const coverage = {
      heading: 'Gdje dolazim', intro: '', closing: [],
      groups: [{ _key: 'djakovo', label: route.label, path: route.path, places: ['Đakovo', 'Viškovci', 'Strizivojna'] }],
    }
    const { '@graph': graph } = structuredData(false, { route, document, coverage: route.id === 'landing-djakovo' ? coverage : undefined, origin: 'https://neurozone.hr' })
    const webPage = graph.find(entity => entity['@type'] === 'WebPage')
    const service = graph.find(entity => entity['@type'] === 'Service')
    assert.ok(webPage && 'dateModified' in webPage)
    assert.equal(webPage.dateModified, document.modifiedDate)
    assert.equal(Boolean(service), 'serviceType' in route)
    assert.equal('about' in webPage, Boolean(service))
    if (route.id === 'landing-djakovo') {
      assert.ok(service && 'areaServed' in service)
      assert.deepEqual(service.areaServed, [{ '@type': 'City', name: 'Đakovo' }, { '@type': 'Place', name: 'Viškovci' }, { '@type': 'Place', name: 'Strizivojna' }])
    }
  }
})
