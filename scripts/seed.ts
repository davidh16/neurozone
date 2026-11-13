import { createClient } from '@sanity/client'
import { getCliClient } from 'sanity/cli'
import { loadEnv } from 'vite'
import { pages } from '../src/content'
import { demoContent } from '../src/demo-content'

const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
const useCliLogin = process.argv.includes('--cli-login')
if (!env.SANITY_STUDIO_PROJECT_ID || (!useCliLogin && !env.SANITY_API_TOKEN)) throw new Error('Set SANITY_STUDIO_PROJECT_ID and use npm run cms:seed:login, or provide a write-capable SANITY_API_TOKEN in .env.')
const config = { projectId: env.SANITY_STUDIO_PROJECT_ID, dataset: env.SANITY_STUDIO_DATASET || 'production', apiVersion: '2026-01-01', useCdn: false }
const client = useCliLogin ? getCliClient(config) : createClient({ ...config, token: env.SANITY_API_TOKEN })
const transaction = client.transaction()
for (const page of pages) transaction.createIfNotExists(demoContent[page.id])
await transaction.commit()
console.log('Placeholder documents created where absent. Existing pages were not overwritten.')
