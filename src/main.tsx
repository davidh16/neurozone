import { useEffect, useRef, useState } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { blogPath, blogSlugFromPath, type BlogPost } from './blog'
import { App } from './App'
import { demoContent } from './demo-content'
import { normalizePage, pageFromPath, pages, type PageId, type SiteContent } from './content'
import './styles.css'

declare global { interface Window { __NEUROZONE__?: SiteContent } }

function Preview() {
  const [content, setContent] = useState<SiteContent | null>(null)
  const initialScrollDone = useRef(false)
  const requestedPage = new URLSearchParams(window.location.search).get('page')
  const [post, setPost] = useState<BlogPost | undefined>()
  const page: PageId | 'blog' = requestedPage === 'blog' ? 'blog' : pages.find(item => item.id === requestedPage)?.id ?? 'home'
  const studioOrigin = import.meta.env.VITE_STUDIO_ORIGIN || 'http://localhost:3333'
  useEffect(() => {
    if (!content || initialScrollDone.current) return
    initialScrollDone.current = true
    try {
      const target = decodeURIComponent(window.location.hash.slice(1))
      if (target) document.getElementById(target)?.scrollIntoView()
    } catch {}
  }, [content])
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== studioOrigin || event.source !== window.parent || event.data?.type !== 'neurozone:content') return
      const incoming = event.data.content
      if (!incoming || typeof incoming !== 'object') return
      setContent({ ...Object.fromEntries(pages.map(item => [item.id, normalizePage(incoming[item.id], demoContent[item.id])])), posts: Array.isArray(incoming.posts) ? incoming.posts : [] } as SiteContent)
      const requestedPost = new URLSearchParams(window.location.search).get('post')
      setPost(incoming.posts?.find((item: BlogPost) => item._id.replace(/^drafts\./, '') === requestedPost))
    }
    window.addEventListener('message', receive)
    window.parent.postMessage({ type: 'neurozone:ready' }, studioOrigin)
    return () => window.removeEventListener('message', receive)
  }, [studioOrigin])
  return content ? <div onClickCapture={event => {
    const anchor = (event.target as Element).closest('a')
    if (!anchor || anchor.getAttribute('href')?.startsWith('#')) return
    const target = new URL(anchor.href)
    if (target.origin !== window.location.origin) return
    const destinationPost = content.posts?.find(item => item.slug?.current === blogSlugFromPath(target.pathname))
    const destination = target.pathname === blogPath || destinationPost ? 'blog' : pageFromPath(target.pathname)
    if (!destination) return
    event.preventDefault()
    target.pathname = '/preview/'
    target.searchParams.set('page', destination)
    if (destinationPost) target.searchParams.set('post', destinationPost._id.replace(/^drafts\./, ''))
    else target.searchParams.delete('post')
    window.location.assign(target.href)
  }}><App content={content} page={page} post={post} preview /></div> : <div className="preview-waiting"><h1>Pretpregled stranice</h1><p>Otvorite pretpregled iz Neurozone uređivača. Nacrti se prikazuju samo unutar vaše prijavljene CMS sesije.</p></div>
}

const root = document.getElementById('root')!
if (window.location.pathname.startsWith('/preview')) {
  createRoot(root).render(<Preview />)
} else {
  const content = window.__NEUROZONE__ ?? demoContent
  const path = window.location.pathname
  const post = content.posts?.find(item => item.slug.current === blogSlugFromPath(path))
  const page = path.replace(/\/?$/, '/') === blogPath || post ? 'blog' : pageFromPath(path)
  const app = <App content={content} page={page} post={post} />
  if (window.__NEUROZONE__) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
