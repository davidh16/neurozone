import type { BlogPost } from './blog'
import { landingRoutes, type Coverage, type LandingPageContent, type LandingPageId, type RichText } from './landing-pages'

export type PageId = 'home' | 'about' | 'services' | 'contact'
export type PublicPageId = PageId | 'impressum' | LandingPageId

export type Photo = {
  src?: string
  alt: string
  caption?: string
  asset?: { _ref?: string; url?: string; metadata?: { dimensions?: { width: number; height: number } } }
  hotspot?: { x: number; y: number }
}

export type Service = {
  _key: string
  _type?: 'service'
  title: string
  description: string
  descriptionRich?: RichText
  pagePath?: string
  pageLinkLabel?: string
}
export type PageContent = {
  _id: string
  _type: string
  title: string
  description: string
  eyebrow: string
  heading: string
  subheading?: string
  intro: string
  body: string
  sectionHeading: string
  introRich?: RichText
  bodyRich?: RichText
  credentials?: RichText
  coverage?: Coverage
  servicesIntro?: RichText
  servicesNote?: RichText
  ctaText?: string
  ctaHeading?: string
  servicesHeading?: string
  footerText?: string
  photo: Photo
  services?: Service[]
  email?: string
  phone?: string
  whatsapp?: string
  address?: string
  hours?: string
  instagram?: string
  facebook?: string
  privacy?: string
  isPlaceholder?: boolean
}

export type SiteContent = Record<PageId, PageContent> & {
  posts?: BlogPost[]
  landingPages?: Partial<Record<LandingPageId, LandingPageContent>>
}

export const pages: { id: PageId; path: string; label: string }[] = [
  { id: 'home', path: '/', label: 'Naslovna' },
  { id: 'about', path: '/o-meni/', label: 'O meni' },
  { id: 'services', path: '/usluge/', label: 'Usluge' },
  { id: 'contact', path: '/kontakt/', label: 'Kontakt' },
]

export const impressum = {
  id: 'impressum' as const,
  path: '/impressum/',
  title: 'Impressum | Neurozone',
  description: 'Podaci o pružatelju usluga Neurozone: naziv, sjedište, kontakt i upis u registar.',
}

export function pageFromPath(path: string): PublicPageId | undefined {
  const normalized = path.endsWith('/') ? path : `${path}/`
  if (normalized === impressum.path) return impressum.id
  return pages.find(page => page.path === normalized)?.id || landingRoutes.find(route => route.path === normalized)?.id
}

export const localPhotoDimensions: Record<string, { width: number; height: number }> = {
  '/images/therapy-hero.jpg': { width: 1800, height: 1200 },
  '/images/hand-therapy.jpg': { width: 1200, height: 2131 },
  '/images/therapy-detail.jpg': { width: 1200, height: 2131 },
}

export function imageUrl(photo: Photo, projectId = '', dataset = 'production', width = 1800): string {
  if (photo.asset?._ref && projectId) {
    const match = /^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/.exec(photo.asset._ref)
    if (match) return `https://cdn.sanity.io/images/${projectId}/${dataset}/${match[1]}-${match[2]}.${match[3]}?w=${width}&auto=format&fit=max`
  }
  const candidate = photo.asset?.url || photo.src || ''
  if (candidate.startsWith('https://cdn.sanity.io/images/')) {
    const url = new URL(candidate)
    url.searchParams.set('w', String(width))
    url.searchParams.set('auto', 'format')
    url.searchParams.set('fit', 'max')
    return url.href
  }
  if (localPhotoDimensions[candidate]) return candidate.replace(/\.jpg$/, `-${Math.min(width, localPhotoDimensions[candidate].width)}.webp`)
  return candidate.startsWith('/images/') ? candidate : ''
}

export function imageDimensions(photo: Photo): { width: number; height: number } | undefined {
  const dimensions = photo.asset?.metadata?.dimensions || localPhotoDimensions[photo.src || '']
  if (dimensions) return dimensions
  const match = /-(\d+)x(\d+)(?:-|\.)/.exec(photo.asset?._ref || photo.asset?.url || '')
  return match ? { width: Number(match[1]), height: Number(match[2]) } : undefined
}

export function safeLink(value: string | undefined): string | undefined {
  if (!value) return undefined
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : undefined
  } catch { return undefined }
}

export function phoneLink(value: string | undefined): string | undefined {
  const cleaned = value?.replace(/[\s()-]/g, '')
  return cleaned && /^\+?[0-9]{6,15}$/.test(cleaned) ? `tel:${cleaned}` : undefined
}

export function whatsappLink(value: string | undefined): string | undefined {
  const phone = phoneLink(value)?.slice(4).replace(/^\+/, '')
  return phone ? `https://wa.me/${phone}` : undefined
}

export function normalizePage(value: unknown, fallback: PageContent): PageContent {
  if (!value || typeof value !== 'object') return fallback
  const record = value as Record<string, unknown>
  const result = { ...fallback }
  for (const key of ['title', 'description', 'eyebrow', 'heading', 'subheading', 'intro', 'body', 'sectionHeading', 'ctaHeading', 'ctaText', 'servicesHeading', 'footerText', 'email', 'phone', 'whatsapp', 'address', 'hours', 'instagram', 'facebook', 'privacy'] as const) {
    result[key] = typeof record[key] === 'string' ? record[key] : ''
  }
  for (const fieldName of ['introRich', 'bodyRich', 'credentials', 'servicesIntro', 'servicesNote'] as const) {
    if (Array.isArray(record[fieldName])) result[fieldName] = record[fieldName] as RichText
  }
  if (record.coverage && typeof record.coverage === 'object') result.coverage = record.coverage as Coverage
  if (typeof record.isPlaceholder === 'boolean') result.isPlaceholder = record.isPlaceholder
  result.photo = record.photo && typeof record.photo === 'object' ? { alt: '', ...record.photo as Partial<Photo> } : { alt: '' }
  result.services = []
  if (Array.isArray(record.services)) {
    result.services = record.services.filter((item): item is Service => Boolean(item && typeof item === 'object' && typeof item._key === 'string' && typeof item.title === 'string' && typeof item.description === 'string'))
  }
  return result
}
