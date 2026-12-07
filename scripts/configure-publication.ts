import { readFile } from 'node:fs/promises'
import { getCliClient } from 'sanity/cli'

const client = getCliClient({ apiVersion: '2025-02-19', useCdn: false })
const projectId = client.config().projectId!
const dataset = client.config().dataset || 'production'
const endpoint = `/hooks/projects/${projectId}`
const name = 'Neurozone published pages → Cloudflare'
const hooks = await client.request<{ id: string; name: string; dataset: string; url: string }[]>({ url: endpoint })
const existing = hooks.find(hook => hook.name === name && hook.dataset === dataset)
const fileIndex = process.argv.indexOf('--hook-file')
if (fileIndex >= 0 && !process.argv[fileIndex + 1]) throw new Error('Provide a file path after --hook-file.')
const url = fileIndex >= 0 ? (await readFile(process.argv[fileIndex + 1], 'utf8')).trim() : existing?.url
if (!url) throw new Error('No publication webhook exists. Provide --hook-file with the Cloudflare Pages deploy hook URL.')
const target = new URL(url)
if (target.origin !== 'https://api.cloudflare.com' || !/^\/client\/v4\/pages\/webhooks\/deploy_hooks\/[a-zA-Z0-9-]+$/.test(target.pathname) || target.search || target.hash) throw new Error('Expected a Cloudflare Pages deploy hook URL.')

const body = {
  name, dataset, url, apiVersion: 'v2025-02-19', httpMethod: 'POST',
  includeDrafts: false, includeAllVersions: false, isDisabledByUser: false,
  rule: {
    on: ['create', 'update', 'delete'],
    filter: '_id in ["home", "about", "services", "contact"] || _type in ["blogPost", "landingPage"]',
    projection: '{"page": _id, "revision": _rev}',
  },
}
await client.request({ url: existing ? `${endpoint}/${existing.id}` : endpoint, method: existing ? 'PATCH' : 'POST', body: existing ? body : { type: 'document', ...body } })
console.log('Publication webhook configured for published pages, landing pages, and blog posts. Draft and release changes are excluded.')
