import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'
import { getCliClient } from 'sanity/cli'
import type { PageContent } from '../src/content'
import { splitAboutParagraphs } from './split-about-paragraphs'

type AboutDocument = PageContent & { _rev: string }

const client = getCliClient({ apiVersion: '2026-01-01', useCdn: false, perspective: 'raw' })
const ids = ['about', 'drafts.about']
const readAboutDocuments = () => client.fetch<AboutDocument[]>('*[_id in $ids] | order(_id asc)', { ids })
const documents = await readAboutDocuments()
const about = documents.find(document => document._id === 'about')
if (!about || about._type !== 'aboutPage') throw new Error('Missing published About document.')

const changes = splitAboutParagraphs(about)
const backupToApply = process.argv.find(argument => argument.startsWith('--apply='))?.slice('--apply='.length)
const backupRoot = 'output/private/seo-treci-krug'
await mkdir(backupRoot, { recursive: true, mode: 0o700 })
const backupDirectory = await mkdtemp(`${backupRoot}/sanity-`)
await writeFile(`${backupDirectory}/before.json`, JSON.stringify(documents, null, 2), { mode: 0o600 })
await writeFile(`${backupDirectory}/proposed.json`, JSON.stringify(changes, null, 2), { mode: 0o600 })
console.log(`Saved the About backup and proposed changes in ${backupDirectory}.`)

if (backupToApply) {
  const reviewedDocuments = JSON.parse(await readFile(`${backupToApply}/before.json`, 'utf8'))
  const reviewedChanges = JSON.parse(await readFile(`${backupToApply}/proposed.json`, 'utf8'))
  if (!isDeepStrictEqual(documents, reviewedDocuments) || !isDeepStrictEqual(changes, reviewedChanges)) {
    throw new Error('About changed since review. Check the new backup before applying.')
  }
}

if (isDeepStrictEqual(changes, { intro: about.intro, bodyRich: about.bodyRich })) {
  console.log('The About paragraphs are already split.')
} else {
  const transaction = await client.transaction()
    .patch(about._id, patch => patch.ifRevisionId(about._rev).set(changes))
    .commit({ visibility: 'sync', dryRun: !backupToApply })

  if (backupToApply) {
    const updatedDocuments = await readAboutDocuments()
    await writeFile(`${backupDirectory}/after.json`, JSON.stringify(updatedDocuments, null, 2), { mode: 0o600 })
    const updatedAbout = updatedDocuments.find(document => document._id === about._id)
    if (!updatedAbout || !isDeepStrictEqual(changes, { intro: updatedAbout.intro, bodyRich: updatedAbout.bodyRich })) {
      throw new Error(`Sanity transaction ${transaction.transactionId} returned unexpected About content.`)
    }
    console.log(`Published and verified Sanity transaction ${transaction.transactionId}.`)
  } else {
    console.log('Sanity accepted the About update in dry-run mode.')
  }
}
