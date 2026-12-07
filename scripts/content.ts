import { mkdir, writeFile } from 'node:fs/promises'
import { loadEnv } from 'vite'
import { createClient } from '@sanity/client'
import { blogQuery, validBlogSlug, type BlogPost } from '../src/blog'
import { demoContent } from '../src/demo-content'
import { normalizePage, pages, type SiteContent } from '../src/content'

import { landingRoutes, type LandingPageContent } from '../src/landing-pages'
import { seoExistingPageChanges, seoLandingDocuments } from './seo-round-two'

const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
const projectId = env.VITE_SANITY_PROJECT_ID
const allowPlaceholder = env.ALLOW_PLACEHOLDER_CONTENT !== 'false'
const previewSeo = env.PREVIEW_SEO_ROUND_TWO === 'true' || !projectId
if (env.CF_PAGES && previewSeo && !allowPlaceholder) throw new Error('Production builds require published Sanity content.')
let content: SiteContent = structuredClone(demoContent)
const revisions: Record<string, string> = {}
const modifiedAtByDocument: Record<string, string> = {}
if (projectId) {
  const client = createClient({ projectId, dataset: env.VITE_SANITY_DATASET || 'production', apiVersion: '2026-01-01', useCdn: false, perspective: 'published' })
  const documents = await client.fetch('*[_id in $ids]{...,photo{...,asset->{url,metadata{dimensions}}}}', { ids: pages.map(page => page.id) })
  if (!previewSeo) {
    const landingDocuments = await client.fetch<LandingPageContent[]>('*[_type == "landingPage" && _id in $ids]', { ids: landingRoutes.map(route => route.id) })
    content.landingPages = Object.fromEntries(landingDocuments.map(document => [document._id, document]))
    for (const route of landingRoutes) {
      const document = content.landingPages[route.id]
      if (!document) throw new Error(`Missing published landing page: ${route.id}`)
      if (!document.heading?.trim() || !document.title?.trim() || !document.description?.trim() || !document.intro?.length || !document.body?.length || !document.author?.length || !document.related?.length || !document.ctaHeading?.trim() || !document.ctaBody?.length || !/^\d{4}-\d{2}-\d{2}$/.test(document.modifiedDate) || !Number.isFinite(Date.parse(document.modifiedDate))) {
        throw new Error(`Invalid published landing page: ${route.id}`)
      }
      if (document._rev) revisions[route.id] = document._rev
      if (document._updatedAt) modifiedAtByDocument[route.id] = document._updatedAt
    }
  }
  const posts = await client.fetch<BlogPost[]>(blogQuery)
  const slugs = new Set<string>()
  for (const post of posts) {
    if (!validBlogSlug.test(post.slug?.current || '') || slugs.has(post.slug.current) || !post.title?.trim() || !post.excerpt?.trim() || !Number.isFinite(Date.parse(post.publishedAt)) || !post.body?.length) throw new Error(`Invalid published blog post: ${post._id}`)
    slugs.add(post.slug.current)
    if (post._rev) revisions[post._id] = post._rev
    if (post._updatedAt) modifiedAtByDocument[post._id] = post._updatedAt
  }
  content.posts = posts
  for (const page of pages) {
    const document = documents.find((item: { _id: string }) => item._id === page.id)
    if (!document) throw new Error(`Missing published page: ${page.id}. Seed and publish every page before building.`)
    content[page.id] = normalizePage(document, demoContent[page.id])
    revisions[page.id] = document._rev
    if (document._updatedAt) modifiedAtByDocument[page.id] = document._updatedAt
  }
} else if (!allowPlaceholder) throw new Error('A Sanity project is required for a production launch.')
if (previewSeo) {
  const changes = seoExistingPageChanges(content, Boolean(projectId))
  for (const page of pages) content[page.id] = { ...content[page.id], ...changes[page.id] }
  const draftDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zagreb' }).format(new Date())
  content.landingPages = Object.fromEntries(seoLandingDocuments(draftDate).map(document => [document._id, document]))
}

if (!allowPlaceholder) {
  for (const page of pages) {
    const document = content[page.id]
    if (document.isPlaceholder !== false || /lorem ipsum|ogledni tekst/i.test(JSON.stringify(document))) throw new Error(`Replace placeholder content and clear the placeholder flag on ${page.id} before launch.`)
    if (!document.heading.trim() || !document.title.trim() || !document.description.trim()) throw new Error(`Required page content is missing: ${page.id}`)
  }
  if (!content.contact.privacy?.trim() || !content.contact.email?.trim()) throw new Error('Contact details and privacy information must be completed before launch.')
}
await mkdir('src/generated', { recursive: true })
await writeFile('src/generated/content.json', JSON.stringify(content, null, 2))
await writeFile('src/generated/revisions.json', JSON.stringify(revisions))
await writeFile('src/generated/modified.json', JSON.stringify(modifiedAtByDocument))
console.log(previewSeo ? 'Building SEO review content with indexing disabled.' : projectId ? 'Published CMS content loaded. Drafts excluded.' : 'Building clearly marked, no-index placeholder content.')
