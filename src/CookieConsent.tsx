import { useEffect, useRef, useState } from 'react'

export const analyticsConsentKey = 'neurozone.analytics-consent'

declare global {
  interface Window { gtag?: (...argumentsList: unknown[]) => void }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const acceptButton = useRef<HTMLButtonElement>(null)
  const settingsButton = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    try {
      const savedConsent = localStorage.getItem(analyticsConsentKey)
      setVisible(savedConsent !== 'granted' && savedConsent !== 'denied')
    } catch { setVisible(true) }
    const openSettings = (event: Event) => {
      settingsButton.current = event.target instanceof HTMLButtonElement ? event.target : null
      setVisible(true)
      requestAnimationFrame(() => acceptButton.current?.focus())
    }
    document.addEventListener('neurozone:cookie-settings', openSettings)
    return () => document.removeEventListener('neurozone:cookie-settings', openSettings)
  }, [])

  function saveConsent(analyticsStorage: 'granted' | 'denied') {
    window.gtag?.('consent', 'update', { analytics_storage: analyticsStorage })
    try { localStorage.setItem(analyticsConsentKey, analyticsStorage) } catch {}
    setVisible(false)
    settingsButton.current?.focus()
  }

  return visible ? <section className="cookie-banner" role="region" aria-label="Postavke kolačića">
    <p>Uz Vašu privolu koristimo kolačiće Google Analyticsa da vidimo kako se stranica koristi. <a href="/kontakt/#privatnost">Više u pravilima privatnosti.</a></p>
    <div className="cookie-actions"><button ref={acceptButton} className="button" onClick={() => saveConsent('granted')}>Prihvaćam</button><button className="button" onClick={() => saveConsent('denied')}>Odbijam</button></div>
  </section> : null
}
