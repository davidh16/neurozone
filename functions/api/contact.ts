type Env = { RESEND_API_KEY?: string; TURNSTILE_SECRET_KEY?: string; CONTACT_TO?: string; CONTACT_FROM?: string; SITE_ORIGIN?: string; CONTACT_ENABLED?: string }
type Context = { request: Request; env: Env }
type ContactFields = { name: string; email: string; phone: string; message: string; website: string; token: string; requestId: string }

function reply(status: number, message: string) {
  return new Response(JSON.stringify({ message }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
}

export function validateContact(value: unknown): ContactFields | null {
  if (!value || typeof value !== 'object') return null
  const fields = value as Record<string, unknown>
  const read = (key: string) => typeof fields[key] === 'string' ? fields[key].trim() : ''
  const result = { name: read('name'), email: read('email'), phone: read('phone'), message: read('message'), website: read('website'), token: read('token'), requestId: read('requestId') }
  if (!result.name || result.name.length > 100 || result.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email) || /[\r\n]/.test(result.name + result.email + result.phone)) return null
  if (result.phone.length > 40 || result.message.length < 10 || result.message.length > 4000 || result.token.length > 2048 || !result.token || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(result.requestId)) return null
  return result
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (env.CONTACT_ENABLED !== 'true' || !env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY || !env.CONTACT_TO || !env.CONTACT_FROM || !env.SITE_ORIGIN) return reply(503, 'Obrazac trenutačno nije dostupan.')
  if (request.headers.get('Origin') !== env.SITE_ORIGIN) return reply(403, 'Nedopušten zahtjev.')
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, 'Nepodržan zahtjev.')
  if (Number(request.headers.get('Content-Length')) > 12000) return reply(413, 'Poruka je preduga.')
  let raw: string
  try {
    const reader = request.body?.getReader()
    if (!reader) return reply(400, 'Nedostaju podaci.')
    const chunks: Uint8Array[] = []
    let total = 0
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      total += chunk.value.byteLength
      if (total > 12000) { await reader.cancel(); return reply(413, 'Poruka je preduga.') }
      chunks.push(chunk.value)
    }
    const bytes = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    raw = new TextDecoder().decode(bytes)
  } catch { return reply(400, 'Neispravan zahtjev.') }
  let data: unknown
  try { data = JSON.parse(raw) } catch { return reply(400, 'Neispravan zahtjev.') }
  if (data && typeof data === 'object' && typeof (data as Record<string, unknown>).website === 'string' && (data as Record<string, unknown>).website) return reply(200, 'Poruka zaprimljena.')
  const fields = validateContact(data)
  if (!fields) return reply(400, 'Provjerite unesene podatke.')
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: fields.token, remoteip: request.headers.get('CF-Connecting-IP') || undefined }), signal: AbortSignal.timeout(8000) })
    if (!verification.ok) return reply(503, 'Provjera zaštite nije dostupna.')
    const result = await verification.json() as { success?: boolean; hostname?: string; action?: string }
    if (!result.success || result.hostname !== new URL(env.SITE_ORIGIN).hostname || result.action !== 'contact') return reply(403, 'Provjera zaštite nije uspjela.')
    const delivery = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `contact-${fields.requestId}` }, body: JSON.stringify({ from: env.CONTACT_FROM, to: [env.CONTACT_TO], reply_to: fields.email, subject: 'Novi upit — Neurozone', text: `Ime: ${fields.name}\nE-pošta: ${fields.email}\nTelefon: ${fields.phone || 'Nije naveden'}\n\n${fields.message}` }), signal: AbortSignal.timeout(10000) })
    if (!delivery.ok) return reply(delivery.status === 429 ? 429 : 502, 'Slanje nije uspjelo. Pokušajte ponovno.')
    return reply(200, 'Poruka je poslana.')
  } catch { return reply(502, 'Slanje nije uspjelo. Pokušajte ponovno.') }
}

export function onRequestGet() { return reply(405, 'Metoda nije podržana.') }
