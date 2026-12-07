import { useCallback, useEffect, useRef, useState } from 'react'
import { Box, Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { useClient } from 'sanity'
import type { UserViewComponent } from 'sanity/structure'
import { blogQuery, type BlogPost } from '../src/blog'
import { demoContent } from '../src/demo-content'
import { normalizePage, pages, type SiteContent } from '../src/content'
import { landingRoutes, type LandingPageContent } from '../src/landing-pages'
import { previewSizing } from './previewSizing'

export const PreviewPane: UserViewComponent = ({ document }) => {
  const client = useClient({ apiVersion: '2026-01-01' })
  const iframe = useRef<HTMLIFrameElement>(null)
  const previewArea = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(1280)
  const [area, setArea] = useState({ width: 1280, height: 720 })
  const [published, setPublished] = useState<SiteContent | null>(null)
  const [error, setError] = useState('')
  const [deployment, setDeployment] = useState('Status javne stranice još nije dostupan.')
  const pageId = document.displayed?._id?.replace(/^drafts\./, '')
  const isBlog = document.displayed?._type === 'blogPost'
  const page = pages.find(item => item.id === pageId)
  const landingRoute = landingRoutes.find(route => route.id === pageId)
  const publicPath = isBlog ? `/blog/${(document.displayed?.slug as { current?: string })?.current || ''}/` : page?.path || landingRoute?.path || '/'
  const website = process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:5173'
  const origin = new URL(website).origin
  const { scale, frameHeight } = previewSizing(area, width)

  useEffect(() => {
    const element = previewArea.current
    if (!element) return
    const measure = () => {
      const availableWidth = element.clientWidth - 24
      const availableHeight = element.clientHeight - 24
      if (availableWidth > 0 && availableHeight > 0) setArea(previous =>
        previous.width === availableWidth && previous.height === availableHeight
          ? previous : { width: availableWidth, height: availableHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    client.withConfig({ perspective: 'published', useCdn: false }).fetch('{"pages": *[_id in $ids], "posts": ' + blogQuery + ', "landingPages": *[_id in $landingIds]}', { ids: pages.map(item => item.id), landingIds: landingRoutes.map(route => route.id) }).then(result => {
      if (active) setPublished({ ...Object.fromEntries(pages.map(item => [item.id, normalizePage(result.pages.find((entry: { _id: string }) => entry._id === item.id), demoContent[item.id])])), posts: result.posts, landingPages: Object.fromEntries(result.landingPages.map((landingPage: LandingPageContent) => [landingPage._id, landingPage])) } as SiteContent)
    }).catch(() => { if (active) setError('Nije moguće učitati objavljeni sadržaj. Provjerite vezu i ponovno otvorite pretpregled.') })
    return () => { active = false }
  }, [client])

  const send = useCallback(() => {
    if ((!page && !isBlog && !landingRoute) || !published) return
    const content = page ? { ...published, [page.id]: normalizePage(document.displayed, demoContent[page.id]) } : { ...published }
    if (landingRoute) {
      content.landingPages = { ...published.landingPages, [landingRoute.id]: { ...document.displayed, _id: landingRoute.id } as LandingPageContent }
    }
    const post = isBlog ? { ...document.displayed, slug: { current: (document.displayed?.slug as { current?: string })?.current || 'pretpregled' }, title: document.displayed?.title || 'Naslov objave', publishedAt: Number.isFinite(Date.parse(document.displayed?.publishedAt as string)) ? document.displayed?.publishedAt : new Date().toISOString() } as BlogPost : undefined
    if (post) content.posts = [post, ...(published.posts || []).filter(item => item._id !== pageId)].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    iframe.current?.contentWindow?.postMessage({ type: 'neurozone:content', content }, origin)
  }, [published, document.displayed, page, pageId, isBlog, landingRoute, origin])

  useEffect(() => {
    const ready = (event: MessageEvent) => {
      if (event.origin === origin && event.source === iframe.current?.contentWindow && event.data?.type === 'neurozone:ready') send()
    }
    window.addEventListener('message', ready)
    send()
    return () => window.removeEventListener('message', ready)
  }, [send, origin])

  useEffect(() => {
    let active = true
    const check = async () => {
      try {
        const response = await fetch(`${origin}/build-status.json`, { cache: 'no-store' })
        if (!response.ok) throw new Error()
        const state = await response.json()
        if (active) setDeployment(!document.published ? 'Ova stranica još nije objavljena.' : state.revisions?.[pageId || ''] === document.published._rev ? 'Posljednja objavljena verzija nalazi se na javnoj stranici.' : 'Sadržaj je spremljen u CMS-u. Nova verzija još nije postavljena na javnu stranicu.')
      } catch { if (active) setDeployment('Status postavljanja nije dostupan. Provjerite javnu stranicu nakon objave.') }
    }
    void check()
    const timer = setInterval(check, 15000)
    return () => { active = false; clearInterval(timer) }
  }, [origin, pageId, document.published])

  return <Flex direction="column" height="fill" style={{ minHeight: 0, minWidth: 0 }}>
    <Card padding={3} borderBottom style={{ flexShrink: 0 }}><Stack gap={3}>
      <Flex gap={2} wrap="wrap">
        <Button text="Računalo" mode={width === 1280 ? 'default' : 'ghost'} onClick={() => setWidth(1280)} />
        <Button text="Mobitel" mode={width === 390 ? 'default' : 'ghost'} onClick={() => setWidth(390)} />
        <Button text="Osvježi" mode="ghost" onClick={send} />
        <Button as="a" href={`${origin}${publicPath}`} target="_blank" rel="noreferrer" text="Javna stranica ↗" mode="ghost" />
      </Flex>
      <Text size={1} muted>{deployment}</Text>
      <Text size={1} muted>Pretpregled nacrta · {width} px{scale < 1 ? ` · prikaz ${Math.round(scale * 100)} %` : ''} · objava vrijedi samo za otvorenu stranicu.</Text>
      {error && <Text size={1}>{error}</Text>}
    </Stack></Card>
    <Box ref={previewArea} flex={1} style={{ minHeight: 0, minWidth: 0, overflow: 'hidden', background: '#e9eee5', padding: 12 }}>
      {published && <div style={{ position: 'relative', width: width * scale, height: frameHeight * scale, margin: '0 auto', overflow: 'hidden' }}>
        <iframe ref={iframe} title="Pretpregled web-stranice" src={`${origin}/preview/?page=${isBlog ? 'blog' : page?.id || landingRoute?.id || 'home'}${isBlog ? `&post=${encodeURIComponent(pageId || '')}` : ''}`} onLoad={send} sandbox="allow-scripts allow-same-origin" style={{ position: 'absolute', top: 0, left: 0, width, height: frameHeight, transform: `scale(${scale})`, transformOrigin: 'top left', boxSizing: 'border-box', border: '1px solid #d9dfd5', background: 'white', display: 'block' }} />
      </div>}
    </Box>
  </Flex>
}
