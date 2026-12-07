import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  reset: (widget: string) => void
  remove: (widget: string) => void
}

declare global {
  interface Window { turnstile?: Turnstile }
}

export function ContactForm({ preview, placeholder }: { preview: boolean; placeholder: boolean }) {
  const [siteKey, setSiteKey] = useState<string | undefined>(undefined)
  const enabled = Boolean(siteKey) && !preview && (!placeholder || import.meta.env?.VITE_CONTACT_ENABLED === 'true')
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [subject, setSubject] = useState('')
  const captchaElement = useRef<HTMLDivElement>(null)
  const captchaWidget = useRef<string | undefined>(undefined)
  const requestId = useRef<string | undefined>(undefined)

  useEffect(() => {
    setSiteKey(import.meta.env?.VITE_TURNSTILE_SITE_KEY)
    const service = new URLSearchParams(window.location.search).get('usluga')
    const serviceTitle = service === 'bobath' ? 'Bobath koncept' : service === 'pnf' ? 'PNF' : service === 'neuroloska' ? 'Neurološka rehabilitacija u kući' : service
    if (serviceTitle) setSubject(`Zanima me usluga: ${serviceTitle.slice(0, 200)}.\n\n`)
  }, [])

  useEffect(() => {
    if (!enabled) return
    let disposed = false
    const mount = () => {
      if (disposed || !window.turnstile || !captchaElement.current || captchaWidget.current) return
      captchaWidget.current = window.turnstile.render(captchaElement.current, {
        sitekey: siteKey, language: 'hr', action: 'contact',
        callback: (value: string) => setToken(value),
        'expired-callback': () => setToken(''),
        'error-callback': () => { setToken(''); setMessage('Provjera zaštite nije uspjela. Osvježite stranicu ili nam pošaljite e-poštu.') },
      })
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-turnstile]')
    if (!script) {
      script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.dataset.turnstile = 'true'
      document.head.append(script)
    }
    const failed = () => setMessage('Zaštita obrasca nije dostupna. Pokušajte ponovno ili nam pošaljite e-poštu.')
    script.addEventListener('load', mount)
    script.addEventListener('error', failed)
    mount()
    return () => {
      disposed = true
      script?.removeEventListener('load', mount)
      script?.removeEventListener('error', failed)
      if (captchaWidget.current) window.turnstile?.remove(captchaWidget.current)
      captchaWidget.current = undefined
    }
  }, [enabled, siteKey])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!enabled || !token || status === 'sending') return
    const form = event.currentTarget
    const fields = new FormData(form)
    requestId.current ??= crypto.randomUUID()
    setStatus('sending')
    setMessage('Slanje poruke…')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fields.get('name'), email: fields.get('email'), phone: fields.get('phone'), message: fields.get('message'), website: fields.get('website'), token, requestId: requestId.current }),
      })
      if (!response.ok) throw new Error(response.status === 429 ? 'Previše pokušaja. Pričekajte malo pa pokušajte ponovno.' : 'Poruka nije poslana. Pokušajte ponovno ili nam se javite e-poštom.')
      setStatus('success')
      setMessage('Hvala! Vaša je poruka poslana.')
      form.reset()
      setSubject('')
      requestId.current = undefined
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'Slanje nije uspjelo. Pokušajte ponovno.')
    } finally {
      setToken('')
      if (captchaWidget.current) window.turnstile?.reset(captchaWidget.current)
    }
  }

  return <form className="contact-form" onSubmit={submit} onChange={() => { if (status !== 'sending') requestId.current = undefined }}>
    <label>Ime i prezime *<input name="name" autoComplete="name" required maxLength={100} placeholder="Vaše ime" /></label>
    <div className="form-row"><label>E-pošta *<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="ime@primjer.hr" /></label><label>Telefon (neobavezno)<input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="+385" /></label></div>
    <label>Poruka *<textarea name="message" required minLength={10} maxLength={4000} value={subject} onChange={event => setSubject(event.target.value)} placeholder="Kako vam možemo pomoći?" /></label>
    <div className="form-honeypot" aria-hidden="true"><label>Web-stranica<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <p className="form-consent">Kontakt podatke koristimo za odgovor na vaš upit. Molimo ne šaljite medicinsku dokumentaciju ni osjetljive zdravstvene podatke. <a href="#privatnost" onClick={() => document.querySelector<HTMLDetailsElement>('#privatnost details')?.setAttribute('open', '')}>Više o privatnosti.</a></p>
    {preview && <p className="form-disabled-note">Ovo je pretpregled. Slanje poruka ovdje nije uključeno.</p>}
    {enabled && <div ref={captchaElement} />}
    <button className="button" type="submit" disabled={!enabled || !token || status === 'sending'}>{status === 'sending' ? 'Šaljem…' : 'Pošalji poruku'}<ArrowUpRight size={18} /></button>
    <div role="status" aria-live="polite" className={`form-status ${status === 'error' ? 'error' : ''}`}>{status === 'success' && <CheckCircle2 size={18} />} {message}</div>
  </form>
}
