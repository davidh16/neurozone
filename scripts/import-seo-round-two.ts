import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'
import { getCliClient } from 'sanity/cli'
import { pages, type PageContent, type PageId } from '../src/content'
import { landingRoutes, type LandingPageContent } from '../src/landing-pages'
import { seoExistingPageChanges, seoLandingDocuments } from './seo-round-two'

const dateArgument = process.argv.find(argument => argument.startsWith('--date='))
const modifiedDate = dateArgument?.slice('--date='.length) || new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zagreb' }).format(new Date())
if (!/^\d{4}-\d{2}-\d{2}$/.test(modifiedDate) || !Number.isFinite(Date.parse(modifiedDate)) || new Date(modifiedDate).toISOString().slice(0, 10) !== modifiedDate) {
  throw new Error('Use --date=YYYY-MM-DD for the content revision date.')
}

type SanityDocument = (PageContent | LandingPageContent) & { _rev: string }

const client = getCliClient({ apiVersion: '2026-01-01', useCdn: false, perspective: 'raw' })
const landingDocuments = seoLandingDocuments(modifiedDate)
const publishedIds = [...pages.map(page => page.id), ...landingRoutes.map(route => route.id)]
const ids = [...publishedIds, ...publishedIds.map(documentId => `drafts.${documentId}`)]
const documents = await client.fetch<SanityDocument[]>('*[_id in $ids]', { ids })
const documentsById = new Map(documents.map(document => [document._id, document]))
const existingPages = Object.fromEntries(pages.map(page => {
  const document = documentsById.get(page.id)
  if (!document || document._type !== `${page.id}Page`) throw new Error(`Missing published document: ${page.id}`)
  return [page.id, document]
})) as Record<PageId, PageContent & { _rev: string }>
const missingLandingDocuments = landingDocuments.filter(document => !documentsById.has(document._id))
const unexpectedDraft = missingLandingDocuments.find(document => documentsById.has(`drafts.${document._id}`))
if (unexpectedDraft) throw new Error(`A draft already exists for ${unexpectedDraft._id}. Review it before importing.`)

const backupRoot = 'output/private/seo-drugi-krug'
await mkdir(backupRoot, { recursive: true, mode: 0o700 })
const backupDirectory = await mkdtemp(`${backupRoot}/sanity-`)
await writeFile(`${backupDirectory}/before.json`, JSON.stringify(documents, null, 2), { mode: 0o600 })

if (!missingLandingDocuments.length && existingPages.contact.coverage) {
  console.log(`SEO content is already present. Saved backup to ${backupDirectory}.`)
} else {
  const changes = seoExistingPageChanges(existingPages)
  await writeFile(`${backupDirectory}/proposed.json`, JSON.stringify({ changes, create: missingLandingDocuments }, null, 2), { mode: 0o600 })
  console.log(`Saved backup and plan to ${backupDirectory}. ${missingLandingDocuments.length} new documents, four page updates.`)

  const apply = process.argv.includes('--apply')
  const verify = process.argv.includes('--verify')
  if (apply || verify) {
    const transaction = client.transaction()
    for (const document of missingLandingDocuments) transaction.create(document)
    for (const page of pages) {
      transaction.patch(page.id, patch => patch.ifRevisionId(existingPages[page.id]._rev).set(changes[page.id]))
    }

    const result = await transaction.commit({ visibility: 'sync', dryRun: !apply })
    if (!apply) {
      console.log('Sanity accepted the proposed transaction in dry-run mode.')
    } else {
      const after = await client.fetch<SanityDocument[]>('*[_id in $ids]', { ids })
      await writeFile(`${backupDirectory}/after.json`, JSON.stringify(after, null, 2), { mode: 0o600 })
      const expected = [...missingLandingDocuments.map(document => [document._id, document] as const), ...pages.map(page => [page.id, changes[page.id]] as const)]
      for (const [documentId, expectedFields] of expected) {
        const document = after.find(candidate => candidate._id === documentId)
        const actualFields = document as Record<string, unknown> | undefined
        for (const [fieldName, expectedValue] of Object.entries(expectedFields)) {
          if (!isDeepStrictEqual(actualFields?.[fieldName], expectedValue)) throw new Error(`Applied transaction ${result.transactionId}, but ${documentId}.${fieldName} differs from the import plan.`)
        }
      }
      console.log(`Applied and verified Sanity transaction ${result.transactionId}.`)
    }
  }
}
