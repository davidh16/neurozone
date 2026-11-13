import type { BlogPost } from './blog'

export type PageId = 'home' | 'about' | 'services' | 'contact'

export type Photo = {
  src?: string
  alt: string
  caption?: string
  asset?: { _ref?: string; url?: string }
  hotspot?: { x: number; y: number }
}

export type Service = { _key: string; title: string; description: string }
export type PageContent = {
  _id: string
  _type: string
  title: string
  description: string
  eyebrow: string
  heading: string
  intro: string
  body: string
  sectionHeading: string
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

export type SiteContent = Record<PageId, PageContent> & { posts?: BlogPost[] }

export const pages: { id: PageId; path: string; label: string }[] = [
  { id: 'home', path: '/', label: 'Naslovna' },
  { id: 'about', path: '/o-meni/', label: 'O meni' },
  { id: 'services', path: '/usluge/', label: 'Usluge' },
  { id: 'contact', path: '/kontakt/', label: 'Kontakt' },
]

export function pageFromPath(path: string): PageId | undefined {
  const normalized = path.endsWith('/') ? path : `${path}/`
  return pages.find(page => page.path === normalized)?.id
}

export function imageUrl(photo: Photo, projectId = '', dataset = 'production'): string {
  if (photo.asset?._ref && projectId) {
    const match = /^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/.exec(photo.asset._ref)
    if (match) return `https://cdn.sanity.io/images/${projectId}/${dataset}/${match[1]}-${match[2]}.${match[3]}?w=1800&auto=format&q=85`
  }
  const candidate = photo.asset?.url || photo.src || ''
  return candidate.startsWith('/images/') || candidate.startsWith('https://cdn.sanity.io/images/') ? candidate : ''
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
  for (const key of ['title', 'description', 'eyebrow', 'heading', 'intro', 'body', 'sectionHeading', 'ctaHeading', 'servicesHeading', 'footerText', 'email', 'phone', 'whatsapp', 'address', 'hours', 'instagram', 'facebook', 'privacy'] as const) {
    result[key] = typeof record[key] === 'string' ? record[key] : ''
  }
  if (typeof record.isPlaceholder === 'boolean') result.isPlaceholder = record.isPlaceholder
  result.photo = record.photo && typeof record.photo === 'object' ? { alt: '', ...record.photo as Partial<Photo> } : { alt: '' }
  result.services = []
  if (Array.isArray(record.services)) {
    result.services = record.services.filter((item): item is Service => Boolean(item && typeof item === 'object' && typeof item._key === 'string' && typeof item.title === 'string' && typeof item.description === 'string'))
  }
  return result
}
