import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { App } from './App'
import { blogPath, blogSlugFromPath } from './blog'
import { impressum, pageFromPath, type SiteContent } from './content'
import { landingRoutes } from './landing-pages'
import { structuredData } from './seo'

export function SiteNavigation({ content }: { content: SiteContent }) {
  const [url, setUrl] = useState(() => new URL(window.location.href))
  const pending = useRef<{ x: number; y: number } | 'top' | null>(null)
  const canonicalOrigin = useRef(new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || window.location.origin).origin)
  const post = content.posts?.find(item => item.slug.current === blogSlugFromPath(url.pathname))
  const page = (url.pathname.replace(/\/?$/, '/') === blogPath && content.posts?.length) || post ? 'blog' : pageFromPath(url.pathname)

  const landingRoute = landingRoutes.find(route => route.id === page)
  const landingDocument = landingRoute && content.landingPages?.[landingRoute.id]

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    let entry = window.history.state?.neurozoneNavigationKey || crypto.randomUUID()
    window.history.replaceState({ ...window.history.state, neurozoneNavigationKey: entry }, '')
    const positions = new Map<string, { x: number; y: number }>()

    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return
      const target = new URL(anchor.href)
      if (target.origin !== window.location.origin) return
      if (target.pathname === window.location.pathname && target.search === window.location.search) return
      const blog = Boolean(content.posts?.length) && (target.pathname.replace(/\/?$/, '/') === blogPath || content.posts!.some(item => item.slug.current === blogSlugFromPath(target.pathname)))
      const targetPage = pageFromPath(target.pathname)
      const targetLanding = landingRoutes.find(route => route.id === targetPage)
      if ((!targetPage || (targetLanding && !content.landingPages?.[targetLanding.id])) && !blog) return
      event.preventDefault()
      positions.set(entry, { x: window.scrollX, y: window.scrollY })
      entry = crypto.randomUUID()
      window.history.pushState({ neurozoneNavigationKey: entry }, '', target)
      pending.current = 'top'
      setUrl(target)
    }

    const backOrForward = () => {
      positions.set(entry, { x: window.scrollX, y: window.scrollY })
      entry = window.history.state?.neurozoneNavigationKey || crypto.randomUUID()
      pending.current = positions.get(entry) || 'top'
      setUrl(new URL(window.location.href))
    }
    document.addEventListener('click', click)
    window.addEventListener('popstate', backOrForward)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', backOrForward)
      window.history.scrollRestoration = previousRestoration
    }
  }, [content])

  useLayoutEffect(() => {
    const metadata = page === 'blog'
      ? { title: post ? `${post.title} | Neurozone` : 'Blog | Neurozone', description: post?.excerpt || 'Tekstovi o fizioterapiji, pokretu i zdravlju.' }
      : page === 'impressum' ? impressum : landingDocument || (page === 'home' || page === 'about' || page === 'services' || page === 'contact' ? content[page] : { title: 'Stranica nije pronađena — Neurozone', description: '' })
    document.title = metadata.title
    const schema = document.querySelector('script[data-structured-data]')
    if (schema) schema.textContent = JSON.stringify(structuredData(page === 'about', landingRoute && landingDocument ? { route: landingRoute, document: landingDocument, coverage: content.contact.coverage, origin: canonicalOrigin.current } : undefined))
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    const canonical = `${canonicalOrigin.current}${url.pathname.replace(/\/?$/, '/')}`
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
    for (const [name, value] of Object.entries({ title: metadata.title, description: metadata.description, url: canonical, type: 'website' })) {
      document.querySelector(`meta[property="og:${name}"]`)?.setAttribute('content', value)
    }
    const destination = pending.current
    pending.current = null
    if (!destination) return
    document.getElementById('sadrzaj')?.focus({ preventScroll: true })
    if (destination !== 'top') {
      window.scrollTo({ left: destination.x, top: destination.y, behavior: 'instant' })
      return
    }
    let target: HTMLElement | null = null
    try { target = document.getElementById(decodeURIComponent(url.hash.slice(1))) } catch {}
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ left: 0, top: 0, behavior: 'instant' })
  }, [url, page, post, content, landingRoute, landingDocument])

  return <App content={content} page={page} post={post} locationKey={url.pathname + url.search} />
}
