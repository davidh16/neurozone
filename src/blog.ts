import type { PortableTextBlock } from '@portabletext/react'
import type { Photo } from './content'

export type BlogPost = {
  _id: string
  _rev?: string
  _updatedAt?: string
  _type: 'blogPost'
  title: string
  slug: { current: string }
  excerpt: string
  publishedAt: string
  cover?: Photo
  body: (PortableTextBlock | (Photo & { _type: 'image'; _key: string }))[]
}

export const blogPath = '/blog/'
export const blogQuery = '*[_type == "blogPost"] | order(publishedAt desc){...,cover{...,asset->{url,metadata{dimensions}}},body[]{...,asset->{url,metadata{dimensions}}}}'
export const validBlogSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function blogSlugFromPath(path: string): string | undefined {
  return /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(path)?.[1]
}

export function blogDate(date: string): string {
  return new Intl.DateTimeFormat('hr-HR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zagreb' }).format(new Date(date))
}
