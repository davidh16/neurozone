import { useCallback, useEffect, useRef, useState } from 'react'
import { Box, Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { useClient } from 'sanity'
import type { UserViewComponent } from 'sanity/structure'
import { demoContent } from '../src/demo-content'
import { normalizePage, pages, type SiteContent } from '../src/content'

export const PreviewPane: UserViewComponent = ({ document }) => {
  const client = useClient({ apiVersion: '2026-01-01' })
  const iframe = useRef<HTMLIFrameElement>(null)
  const [width, setWidth] = useState(1280)
  const [published, setPublished] = useState<SiteContent | null>(null)
  const [error, setError] = useState('')
  const [deployment, setDeployment] = useState('Status javne stranice još nije dostupan.')
  const pageId = document.displayed?._id?.replace(/^drafts\./, '')
  const page = pages.find(item => item.id === pageId)
  const website = process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:5173'
  const origin = new URL(website).origin

  useEffect(() => {
    let active = true
    client.withConfig({ perspective: 'published', useCdn: false }).fetch('*[_id in $ids]', { ids: pages.map(item => item.id) }).then(documents => {
      if (active) setPublished(Object.fromEntries(pages.map(item => [item.id, normalizePage(documents.find((entry: { _id: string }) => entry._id === item.id), demoContent[item.id])])) as SiteContent)
    }).catch(() => { if (active) setError('Nije moguće učitati objavljeni sadržaj. Provjerite vezu i ponovno otvorite pretpregled.') })
    return () => { active = false }
  }, [client])

  const send = useCallback(() => {
    if (!page || !published) return
    const content = { ...published, [page.id]: normalizePage(document.displayed, demoContent[page.id]) }
    iframe.current?.contentWindow?.postMessage({ type: 'neurozone:content', content }, origin)
  }, [published, document.displayed, page, origin])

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

  return <Stack height="fill"><Card padding={3} borderBottom><Stack gap={3}><Flex gap={2} wrap="wrap"><Button text="Računalo" mode={width === 1280 ? 'default' : 'ghost'} onClick={() => setWidth(1280)} /><Button text="Mobitel" mode={width === 390 ? 'default' : 'ghost'} onClick={() => setWidth(390)} /><Button text="Osvježi" mode="ghost" onClick={send} /><Button as="a" href={`${origin}${page?.path || '/'}`} target="_blank" rel="noreferrer" text="Javna stranica ↗" mode="ghost" /></Flex><Text size={1} muted>{deployment}</Text><Text size={1} muted>Pretpregled nacrta · {width} px · objava vrijedi samo za otvorenu stranicu.</Text>{error && <Text size={1}>{error}</Text>}</Stack></Card><Box flex={1} style={{ overflow: 'auto', background: '#e9eee5', padding: 12 }}>{published && <iframe ref={iframe} title="Pretpregled web-stranice" src={`${origin}/preview/?page=${page?.id || 'home'}`} onLoad={send} sandbox="allow-scripts allow-same-origin" style={{ width, height: 'calc(100vh - 230px)', minHeight: 550, border: '1px solid #d9dfd5', background: 'white', display: 'block', margin: '0 auto' }} />}</Box></Stack>
}
