import { createHash } from 'node:crypto'
import type { PageContent } from '../src/content'

export function sitemapContentVersion(revisions: Record<string, string>, about: PageContent) {
  const { about: _aboutRevision, ...otherRevisions } = revisions
  const source = JSON.stringify({ revisions: otherRevisions, about }, (_key, value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([firstKey], [secondKey]) => firstKey.localeCompare(secondKey, 'en')))
      : value)
  return createHash('sha256').update(source).digest('hex')
}
