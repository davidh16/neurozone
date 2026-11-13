import assert from 'node:assert/strict'
import { test } from 'node:test'
import { act, createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { App } from '../src/App'
import { SiteNavigation } from '../src/SiteNavigation'
import { demoContent } from '../src/demo-content'
import type { BlogPost } from '../src/blog'

const post: BlogPost = {
  _id: 'navigation-post', _type: 'blogPost', title: 'Pokret i zdravlje', slug: { current: 'pokret-i-zdravlje' },
  excerpt: 'Savjeti za svaki dan.', publishedAt: '2026-11-13T12:00:00Z', body: [],
}

test('menu navigation preserves the document and supports history, metadata and contact links', async () => {
  const content = { ...demoContent, posts: [post] }
  const html = renderToString(createElement(App, { content, page: 'home' }))
  const dom = new JSDOM(`<!doctype html><head><title>${content.home.title}</title><meta name="description"><link rel="canonical" href="https://neurozone.hr/"><meta property="og:title"><meta property="og:description"><meta property="og:url"><meta property="og:type"></head><body><div id="root">${html}</div></body>`, { url: 'https://neurozone.hr/' })
  const { window } = dom
  const names = ['window', 'document', 'Element', 'HTMLElement', 'HTMLAnchorElement', 'IS_REACT_ACT_ENVIRONMENT']
  const previous = names.map(name => Object.getOwnPropertyDescriptor(globalThis, name))
  for (const name of names) Object.defineProperty(globalThis, name, { configurable: true, value: name === 'IS_REACT_ACT_ENVIRONMENT' ? true : name === 'window' ? window : Reflect.get(window, name) })
  let scroll = { x: 0, y: 240 }
  const scrolledAnchors: string[] = []
  Object.defineProperty(window, 'scrollX', { get: () => scroll.x })
  Object.defineProperty(window, 'scrollY', { get: () => scroll.y })
  window.scrollTo = ((options: ScrollToOptions) => { scroll = { x: options.left || 0, y: options.top || 0 } }) as typeof window.scrollTo
  window.HTMLElement.prototype.scrollIntoView = function () { scrolledAnchors.push(this.id) }
  const { hydrateRoot } = await import('react-dom/client')
  let root: ReturnType<typeof hydrateRoot> | undefined
  const hydrationErrors: unknown[] = []
  try {
    await act(async () => { root = hydrateRoot(window.document.getElementById('root')!, createElement(SiteNavigation, { content }), { onRecoverableError: error => hydrationErrors.push(error) }) })
    const header = window.document.querySelector('header')
    const footer = window.document.querySelector('footer')
    const documentElement = window.document.documentElement
    const aboutLink = window.document.querySelector('header a[href="/o-meni/"]')!
    const click = new window.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })
    await act(async () => { aboutLink.dispatchEvent(click) })
    assert.equal(click.defaultPrevented, true)
    assert.equal(window.location.pathname, '/o-meni/')
    assert.equal(window.document.title, content.about.title)
    assert.equal(window.document.querySelector('meta[name="description"]')?.getAttribute('content'), content.about.description)
    assert.equal(window.document.querySelector('link[rel="canonical"]')?.getAttribute('href'), 'https://neurozone.hr/o-meni/')
    assert.equal(window.document.querySelector('h1')?.textContent?.replace(/\s/g, ''), content.about.heading.replace(/\s/g, ''))
    assert.equal(window.document.querySelector('header'), header)
    assert.equal(window.document.querySelector('footer'), footer)
    assert.equal(window.document.documentElement, documentElement)
    assert.equal(window.document.activeElement, window.document.getElementById('sadrzaj'))
    assert.deepEqual(scroll, { x: 0, y: 0 })

    scroll = { x: 0, y: 620 }
    await act(async () => { window.document.querySelector('header a[href="/usluge/"]')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    assert.equal(window.location.pathname, '/usluge/')
    await act(async () => {
      const popped = new Promise<void>(resolve => window.addEventListener('popstate', () => resolve(), { once: true }))
      window.history.back()
      await popped
    })
    assert.equal(window.location.pathname, '/o-meni/')
    assert.equal(window.document.title, content.about.title)
    assert.deepEqual(scroll, { x: 0, y: 620 })
    await act(async () => {
      const popped = new Promise<void>(resolve => window.addEventListener('popstate', () => resolve(), { once: true }))
      window.history.forward()
      await popped
    })
    assert.equal(window.location.pathname, '/usluge/')

    await act(async () => { window.document.querySelector('a[href^="/kontakt/?usluga="]')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    assert.equal(window.location.pathname, '/kontakt/')
    const service = new URLSearchParams(window.location.search).get('usluga')!
    assert.ok((window.document.querySelector('textarea[name="message"]') as HTMLTextAreaElement).value.includes(service))
    assert.ok(scrolledAnchors.includes('obrazac'))

    const form = window.document.querySelector('form')
    const privacyLink = window.document.querySelector('form a[href="#privatnost"]')!
    const samePage = new window.MouseEvent('click', { bubbles: true, cancelable: true })
    window.document.addEventListener('click', event => { event.preventDefault() }, { once: true })
    await act(async () => { privacyLink.dispatchEvent(samePage) })
    assert.equal(window.document.querySelector('form'), form)
    assert.equal((window.document.querySelector('#privatnost details') as HTMLDetailsElement).open, true)

    for (const attributes of [{ target: '_blank' }, { download: '' }]) {
      const anchor = window.document.createElement('a')
      anchor.href = '/o-meni/'
      for (const [name, value] of Object.entries(attributes)) anchor.setAttribute(name, value)
      window.document.body.append(anchor)
      let intercepted = true
      window.document.addEventListener('click', event => { intercepted = event.defaultPrevented; event.preventDefault() }, { once: true })
      await act(async () => { anchor.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
      assert.equal(intercepted, false)
      assert.equal(window.location.pathname, '/kontakt/')
      anchor.remove()
    }
    const modified = window.document.querySelector('header a[href="/o-meni/"]')!
    let intercepted = true
    window.document.addEventListener('click', event => { intercepted = event.defaultPrevented; event.preventDefault() }, { once: true })
    await act(async () => { modified.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })) })
    assert.equal(intercepted, false)

    await act(async () => { window.document.querySelector('header a[href="/blog/"]')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    await act(async () => { window.document.querySelector('a[href="/blog/pokret-i-zdravlje/"]')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    assert.equal(window.document.querySelector('h1')?.textContent, post.title)
    assert.equal(window.document.title, `${post.title} | Neurozone`)
    assert.equal(window.document.querySelector('meta[property="og:type"]')?.getAttribute('content'), 'article')
    await act(async () => { window.document.querySelector('.menu-toggle')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    assert.equal(window.document.querySelector('.menu-toggle')?.getAttribute('aria-expanded'), 'true')
    await act(async () => { window.document.querySelector('header .brand')!.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })) })
    assert.equal(window.location.pathname, '/')
    assert.equal(window.document.querySelector('.menu-toggle')?.getAttribute('aria-expanded'), 'false')
    assert.equal(window.document.querySelector('header'), header)
    assert.deepEqual(hydrationErrors, [])
  } finally {
    await act(async () => { root?.unmount() })
    dom.window.close()
    names.forEach((name, index) => { const descriptor = previous[index]; if (descriptor) Object.defineProperty(globalThis, name, descriptor); else Reflect.deleteProperty(globalThis, name) })
  }
})
