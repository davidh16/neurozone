import { createServer, loadEnv } from 'vite'
import { onRequestPost } from '../functions/api/contact'

// Local-only fixture: the exact production handler and form, with live providers.
// Run manually; never start this server or expose these controls in production.
const env = loadEnv('', process.cwd(), '')
const origin = 'http://localhost:4175'
let mode = 'real'
const server = await createServer({ server: { host: '127.0.0.1', port: 4175, strictPort: true } })
server.middlewares.use(async (request, response, next) => {
  if (!['/api/contact', '/__qa/mode'].includes(request.url || '')) return next()
  if (request.headers.origin !== origin || request.method !== 'POST') {
    response.writeHead(403).end('Forbidden')
    return
  }
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(Buffer.from(chunk))
  const body = Buffer.concat(chunks)
  if (request.url === '/__qa/mode') {
    const value = body.toString()
    if (!['real', 'provider-failure', 'disabled'].includes(value)) { response.writeHead(400).end(); return }
    mode = value
    response.writeHead(204).end()
    return
  }
  const result = await onRequestPost({
    request: new Request(`${origin}/api/contact`, { method: 'POST', headers: {
      Origin: origin, 'Content-Type': request.headers['content-type'] || '',
    }, body }),
    env: { ...env, SITE_ORIGIN: origin, CONTACT_ENABLED: mode === 'disabled' ? 'false' : 'true',
      CONTACT_TO: 'info@neurozone.hr', CONTACT_FROM: 'Neurozone web <web@mail.neurozone.hr>',
      RESEND_API_KEY: mode === 'provider-failure' ? 'invalid-qa-key' : env.RESEND_API_KEY },
  })
  console.info(`Contact QA: ${mode}, HTTP ${result.status}`)
  response.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
})
await server.listen()
console.info(`${origin}/tests/contact-browser.html`)
