import assert from 'node:assert/strict'
import { afterEach, test, mock } from 'node:test'
import { onRequestPost, validateContact } from '../functions/api/contact'

const env = { CONTACT_ENABLED: 'true', RESEND_API_KEY: 'test', TURNSTILE_SECRET_KEY: 'test', CONTACT_TO: 'owner@example.com', CONTACT_FROM: 'website@example.com', SITE_ORIGIN: 'https://neurozone.hr' }
const fields = { name: 'Test Visitor', email: 'visitor@example.com', phone: '', message: 'A general appointment inquiry.', website: '', token: 'test-token', requestId: 'c477f923-52d4-49a9-8854-c94b08f3ae75' }
const request = (body: unknown = fields, headers: Record<string, string> = {}) => new Request(`${env.SITE_ORIGIN}/api/contact`, { method: 'POST', headers: { Origin: env.SITE_ORIGIN, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) })
afterEach(() => mock.restoreAll())

test('validates lengths, required values and header injection', () => {
  assert.ok(validateContact(fields))
  for (const change of [{ name: '' }, { name: 'Name\nInjected' }, { email: 'invalid' }, { message: 'short' }, { message: 'a'.repeat(4001) }, { token: '' }, { requestId: 'invalid' }]) assert.equal(validateContact({ ...fields, ...change }), null)
})

test('rejects disabled service, foreign origins, wrong formats and oversized bodies before outbound requests', async () => {
  const outbound = mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected request') })
  assert.equal((await onRequestPost({ request: request(), env: {} })).status, 503)
  assert.equal((await onRequestPost({ request: request(fields, { Origin: 'https://other.example' }), env })).status, 403)
  assert.equal((await onRequestPost({ request: request(fields, { 'Content-Type': 'text/plain' }), env })).status, 415)
  assert.equal((await onRequestPost({ request: request({ message: 'a'.repeat(12001) }), env })).status, 413)
  assert.equal((await onRequestPost({ request: request({}), env })).status, 400)
  assert.equal(outbound.mock.callCount(), 0)
})

test('honeypot reports generic acceptance without sending mail', async () => {
  const outbound = mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected request') })
  assert.equal((await onRequestPost({ request: request({ ...fields, website: 'spam' }), env })).status, 200)
  assert.equal(outbound.mock.callCount(), 0)
})

test('requires successful CAPTCHA with matching hostname and action', async () => {
  for (const captcha of [{ success: false }, { success: true, hostname: 'other.example', action: 'contact' }, { success: true, hostname: 'neurozone.hr', action: 'other' }]) {
    const outbound = mock.method(globalThis, 'fetch', async () => Response.json(captcha))
    assert.equal((await onRequestPost({ request: request(), env })).status, 403)
    assert.equal(outbound.mock.callCount(), 1)
    outbound.mock.restore()
  }
})

test('delivers only to configured recipient with verified sender, reply-to and idempotency', async () => {
  const outbound = mock.method(globalThis, 'fetch', async (url: string | URL | Request, options?: RequestInit) => {
    if (String(url).includes('siteverify')) return Response.json({ success: true, hostname: 'neurozone.hr', action: 'contact' })
    const mail = JSON.parse(String(options?.body))
    assert.deepEqual(mail.to, [env.CONTACT_TO])
    assert.equal(mail.from, env.CONTACT_FROM)
    assert.equal(mail.reply_to, fields.email)
    assert.equal(new Headers(options?.headers).get('Idempotency-Key'), `contact-${fields.requestId}`)
    return Response.json({ id: 'accepted' })
  })
  assert.equal((await onRequestPost({ request: request({ ...fields, to: 'attacker@example.com' }), env })).status, 200)
  assert.equal(outbound.mock.callCount(), 2)
})

test('never reports success on delivery failures or timeouts', async () => {
  for (const status of [429, 500]) {
    const outbound = mock.method(globalThis, 'fetch', async (url: string | URL | Request) => String(url).includes('siteverify') ? Response.json({ success: true, hostname: 'neurozone.hr', action: 'contact' }) : new Response('', { status }))
    assert.equal((await onRequestPost({ request: request(), env })).status, status === 429 ? 429 : 502)
    outbound.mock.restore()
  }
  mock.method(globalThis, 'fetch', async () => { throw new Error('Timeout') })
  assert.equal((await onRequestPost({ request: request(), env })).status, 502)
})
