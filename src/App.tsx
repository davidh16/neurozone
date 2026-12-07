import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowRight, Menu, X, ChevronDown, Phone, Mail, MessageCircle, Instagram, Facebook, MoveUpRight, Plus, MapPin, Clock } from 'lucide-react'
import { imageDimensions, imageUrl, pages, phoneLink, safeLink, whatsappLink, type PageContent, type PublicPageId, type Photo, type SiteContent } from './content'
import { PortableText, toPlainText } from '@portabletext/react'
import { CoverageSection, LandingPage, RichTextContent } from './LandingPage'
import { landingRoutes } from './landing-pages'
import { blogDate, blogPath, type BlogPost } from './blog'
import { ContactForm } from './ContactForm'
import { CookieConsent } from './CookieConsent'

export function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand${light ? ' brand-light' : ''}`} href="/" aria-label="Neurozone — naslovna"><img src={light ? '/images/neurozone-logo-light.svg' : '/images/neurozone-logo.svg'} alt="Neurozone Fizioterapija" width="1040" height="240" /></a>
}

function PhotoBlock({ photo, className = '', eager = false }: { photo: Photo; className?: string; eager?: boolean }) {
  const source = imageUrl(photo, import.meta.env?.VITE_SANITY_PROJECT_ID, import.meta.env?.VITE_SANITY_DATASET)
  const dimensions = imageDimensions(photo)
  const widths = [480, 800, 1200, 1800].filter(width => dimensions && width <= dimensions.width)
  if (dimensions && !widths.includes(Math.min(dimensions.width, 1800))) widths.push(Math.min(dimensions.width, 1800))
  const srcSet = widths.map(width => `${imageUrl(photo, import.meta.env?.VITE_SANITY_PROJECT_ID, import.meta.env?.VITE_SANITY_DATASET, width)} ${width}w`).join(', ')
  const sizes = className.includes('blog-cover') ? '(max-width: 1040px) calc(100vw - 40px), 1000px' : '(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 50vw, 700px'
  return <figure className={`photo ${className}`}>
    {source ? <img src={source} srcSet={srcSet || undefined} sizes={sizes} width={dimensions?.width} height={dimensions?.height} alt={photo.alt || ''} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} style={{ objectPosition: `${(photo.hotspot?.x ?? .5) * 100}% ${(photo.hotspot?.y ?? .5) * 100}%` }} /> : <div className="photo-empty" aria-label="Mjesto za fotografiju" />}
    {photo.caption && <figcaption>{photo.caption}</figcaption>}
  </figure>
}

function Heading({ text }: { text: string }) {
  const [first, ...rest] = text.split('\n')
  return <>{first}{rest.length > 0 && <><br /><span>{rest.join(' ')}</span></>}</>
}

function Paragraphs({ text, className }: { text: string; className?: string }) {
  return <>{text.split(/\n\s*\n/).filter(Boolean).map((paragraph, paragraphIndex) => <p key={paragraphIndex} className={className}>{paragraph}</p>)}</>
}

function ContactLink({ href, children, className = '' }: { href?: string; children: React.ReactNode; className?: string }) {
  return href ? <a className={className} href={href}>{children}</a> : <span className={`${className} unavailable`}>{children}</span>
}

const serviceLinks = ['/pnf-terapija/', '/bobath-terapija/', '/neuroloska-rehabilitacija-u-kuci/']
const coverageLinks = ['/fizioterapija-u-kuci-osijek/', '/fizioterapija-u-kuci-djakovo/']
const footerGroups = [
  { label: 'Usluge', paths: [...serviceLinks, '/rehabilitacija-nakon-ozljede-mozga/', '/rehabilitacija-nakon-mozdanog-udara/'] },
  { label: 'Gdje dolazim', paths: coverageLinks },
  { label: 'Korisno', paths: ['/cesta-pitanja/', '/fizioterapija-u-kuci-hzzo-ili-privatno/'] },
]

function availableLandingLinks(paths: string[], content: SiteContent) {
  return paths.flatMap(path => {
    const route = landingRoutes.find(candidate => candidate.path === path)
    return route && content.landingPages?.[route.id] ? [route] : []
  })
}

type Submenu = 'services' | 'coverage'

function Header({ current, content, showBlog }: { current?: PublicPageId | 'blog'; content: SiteContent; showBlog: boolean }) {
  const [open, setOpen] = useState(false)
  const [submenu, setSubmenu] = useState<Submenu | null>(null)
  const hoveredSubmenu = useRef<Submenu | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const menuButton = useRef<HTMLButtonElement>(null)
  const servicesButton = useRef<HTMLButtonElement>(null)
  const coverageButton = useRef<HTMLButtonElement>(null)
  const navigation = useRef<HTMLElement>(null)
  const services = availableLandingLinks(serviceLinks, content)
  const coverage = availableLandingLinks(coverageLinks, content)

  function closeNavigation() {
    clearTimeout(closeTimer.current)
    hoveredSubmenu.current = null
    setOpen(false)
    setSubmenu(null)
  }

  useEffect(closeNavigation, [current])
  useEffect(() => () => clearTimeout(closeTimer.current), [])
  useEffect(() => {
    if (!submenu) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) setSubmenu(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [submenu])

  function submenuPointerHandlers(submenuName: Submenu) {
    return {
      onPointerEnter(event: React.PointerEvent<HTMLDivElement>) {
        if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 801px) and (hover: hover) and (pointer: fine)').matches) return
        clearTimeout(closeTimer.current)
        hoveredSubmenu.current = submenuName
        if (!navigation.current?.querySelector('.nav-submenu :focus')) setSubmenu(submenuName)
      },
      onPointerLeave(event: React.PointerEvent<HTMLDivElement>) {
        if (event.pointerType !== 'mouse' || hoveredSubmenu.current !== submenuName) return
        hoveredSubmenu.current = null
        const group = event.currentTarget
        closeTimer.current = setTimeout(() => {
          if (!group.querySelector('.nav-submenu :focus')) {
            setSubmenu(openSubmenu => openSubmenu === submenuName ? null : openSubmenu)
          }
        }, 150)
      },
      onBlur(event: React.FocusEvent<HTMLDivElement>) {
        if (!window.matchMedia('(min-width: 801px)').matches) return
        if (event.currentTarget.contains(event.relatedTarget) || hoveredSubmenu.current === submenuName) return
        setSubmenu(openSubmenu => openSubmenu === submenuName ? hoveredSubmenu.current : openSubmenu)
      },
    }
  }

  return <header className="site-header" onKeyDown={event => {
    if (event.key !== 'Escape') return
    if (submenu) {
      clearTimeout(closeTimer.current)
      setSubmenu(null)
      const submenuButton = submenu === 'services' ? servicesButton : coverageButton
      submenuButton.current?.focus()
    } else if (open) {
      closeNavigation()
      menuButton.current?.focus()
    }
  }}><div className="header-inner shell">
    <Brand />
    <button ref={menuButton} className="menu-toggle" aria-expanded={open} aria-controls="main-navigation" aria-label={open ? 'Zatvori izbornik' : 'Otvori izbornik'} onClick={() => open ? closeNavigation() : setOpen(true)}>{open ? <X /> : <Menu />}</button>
    <nav ref={navigation} id="main-navigation" className={open ? 'navigation is-open' : 'navigation'} aria-label="Glavna navigacija">
      {pages.slice(0, 2).map(page => <a key={page.id} href={page.path} aria-current={page.id === current ? 'page' : undefined} onClick={closeNavigation}>{page.label}</a>)}
      <div className="nav-group" {...submenuPointerHandlers('services')}>
        <a href="/usluge/" aria-current={current === 'services' ? 'page' : undefined} onClick={closeNavigation}>Usluge</a>
        {services.length > 0 && <>
          <button type="button" ref={servicesButton} aria-label="Podizbornik Usluge" aria-expanded={submenu === 'services'} aria-controls="nav-services" onClick={() => setSubmenu(submenu === 'services' ? null : 'services')}><ChevronDown size={16} /></button>
          <ul className="nav-submenu" id="nav-services" hidden={submenu !== 'services'}>
            {services.map(route => <li key={route.id}><a href={route.path} aria-current={current === route.id ? 'page' : undefined} onClick={closeNavigation}>{route.label}</a></li>)}
          </ul>
        </>}
      </div>
      {coverage.length > 0 && <div className="nav-group" {...submenuPointerHandlers('coverage')}>
        <button type="button" ref={coverageButton} aria-expanded={submenu === 'coverage'} aria-controls="nav-coverage" onClick={() => setSubmenu(submenu === 'coverage' ? null : 'coverage')}>Gdje dolazim <ChevronDown size={16} /></button>
        <ul className="nav-submenu" id="nav-coverage" hidden={submenu !== 'coverage'}>
          {coverage.map(route => <li key={route.id}><a href={route.path} aria-current={current === route.id ? 'page' : undefined} onClick={closeNavigation}>{route.label}</a></li>)}
        </ul>
      </div>}
      {showBlog && <a href="/blog/" aria-current={current === 'blog' ? 'page' : undefined} onClick={closeNavigation}>Blog</a>}
      {services.length > 0 && <a href="/kontakt/" aria-current={current === 'contact' ? 'page' : undefined} onClick={closeNavigation}>Kontakt</a>}
      <a href="/kontakt/" className="button nav-cta" aria-current={!services.length && current === 'contact' ? 'page' : undefined} onClick={closeNavigation}>Javite se <ArrowUpRight size={17} /></a>
    </nav>
  </div></header>
}

function Footer({ content, showBlog }: { content: SiteContent; showBlog: boolean }) {
  const contact = content.contact
  const instagram = safeLink(contact.instagram)
  const facebook = safeLink(contact.facebook)
  return <footer className="site-footer"><div className="shell">
    <div className="footer-groups"><Brand light />{footerGroups.map(group => {
      const links = availableLandingLinks(group.paths, content)
      return links.length ? <nav key={group.label} aria-label={group.label}><p>{group.label}</p><ul>
        {links.map(route => <li key={route.id}><a href={route.path}>{route.label}</a></li>)}
      </ul></nav> : null
    })}
      <div className="footer-contact">
        <p>Kontakt</p>
        <ul>
          <li><a href="tel:+385955931871">095 593 1871</a></li>
          <li>Đakovo, Osijek i okolica</li>
          {contact.footerText && <li>{contact.footerText}</li>}
        </ul>
        {(instagram || facebook) && <div className="socials">
          {instagram && <a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>}
          {facebook && <a href={facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>}
        </div>}
      </div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Neurozone</span><nav aria-label="Navigacija u podnožju">{pages.slice(1).map(page => <a key={page.id} href={page.path}>{page.label}</a>)}{showBlog && <a href="/blog/">Blog</a>}<a href="/kontakt/#privatnost">Privatnost</a><a href="/impressum/">Impressum</a><button type="button" onClick={event => event.currentTarget.dispatchEvent(new window.Event('neurozone:cookie-settings', { bubbles: true }))}>Postavke kolačića</button></nav></div>
  </div></footer>
}

function Cta({ page }: { page: PageContent }) {
  return <section className="contact-banner shell"><div><span className="eyebrow">KONTAKT</span><h2><Heading text={page.ctaHeading || ''} /></h2>{page.ctaText && <p>{page.ctaText}</p>}</div><a className="button" href="/kontakt/">Javite se <ArrowUpRight size={20} /></a></section>
}

function Home({ content }: { content: SiteContent }) {
  const home = content.home
  return <>
    <section className="hero shell">
      <div className="hero-copy"><span className="eyebrow"><span className="status-dot" />{home.eyebrow}</span><h1><Heading text={home.heading} /></h1><p className="lead">{home.intro}</p><div className="hero-actions"><a className="button" href="/usluge/">Istražite usluge <ArrowUpRight size={19} /></a></div></div>
      <div className="hero-visual"><PhotoBlock photo={home.photo} eager className="hero-photo" /><div className="image-tag"><span className="tag-icon"><MoveUpRight size={27} /></span><div>Neurozone<small>Fizioterapija</small></div></div></div>
    </section>
    <section id="upoznajte" className="about-section shell"><div className="about-visual"><PhotoBlock photo={content.about.photo} /><span className="image-index">01 — O MENI</span></div><div className="section-copy"><span className="eyebrow">OSOBA IZA NEUROZONE</span><h2><Heading text={home.sectionHeading} /></h2><Paragraphs text={home.body} /><a href="/o-meni/" className="text-link"><span className="text-link-label">Više o Zvonimiru</span> <ArrowUpRight size={20} /></a></div></section>
    <section className="services-overview"><div className="shell">
      <div className="section-heading"><div><span className="eyebrow">USLUGE</span><h2><Heading text={home.servicesHeading || ''} /></h2>{home.servicesIntro && <RichTextContent value={home.servicesIntro} />}</div><a className="text-link" href="/usluge/"><span className="text-link-label">Sve usluge</span> <ArrowUpRight size={20} /></a></div>
      <div className="service-cards">{content.services.services?.slice(0, 3).map((service, serviceIndex) => <article className="service-card" key={service._key}>
        <span className="service-card-top"><span>0{serviceIndex + 1}</span><Plus size={22} strokeWidth={1.2} /></span>
        <h3><a href={service.pagePath || `/usluge/#${encodeURIComponent(service._key)}`}>{service.title}</a></h3>
        <p>{service.descriptionRich ? toPlainText(service.descriptionRich) : service.description}</p>
        <span className="card-link">Saznajte više <ArrowUpRight size={19} /></span>
      </article>)}</div>
    </div></section>
    {content.contact.coverage && <CoverageSection coverage={content.contact.coverage} />}
    <Cta page={home} />
  </>
}

function About({ page }: { page: PageContent }) {
  return <><section className="interior-hero about-intro shell"><div>
      <span className="eyebrow">{page.eyebrow}</span><h1><Heading text={page.heading} /></h1>
      {page.subheading && <h2>{page.subheading}</h2>}
      <Paragraphs text={page.intro} className="lead" />
      <a className="button" href="/kontakt/">Javite se <ArrowUpRight size={20} /></a>
    </div></section><section className="story-section shell" id="zvonimir"><PhotoBlock photo={page.photo} eager /><div><h2>{page.sectionHeading}</h2><div className="prose">{page.bodyRich ? <RichTextContent value={page.bodyRich} /> : <Paragraphs text={page.body} />}</div></div></section>{page.credentials && <section className="credentials shell prose"><RichTextContent value={page.credentials} /></section>}<Cta page={page} /></>
}

function Services({ page }: { page: PageContent }) {
  return <>
    <section className="page-intro shell services-intro"><span className="eyebrow">{page.eyebrow}</span><div>
      <h1><Heading text={page.heading} /></h1>
      {page.introRich ? <div className="lead linked-copy"><RichTextContent value={page.introRich} /></div> : <p className="lead">{page.intro}</p>}
    </div></section>
    <section className="service-list shell" aria-label="Pregled usluga">{page.services?.map((service, index) => {
      const serviceTitle = service.title.trim().toLowerCase()
      const inquiry = service._key === 'neuroloska' ? 'neuroloska' : serviceTitle === 'bobath koncept' ? 'bobath' : serviceTitle === 'pnf' ? 'pnf' : service.title
      return <article className="service-row" id={service._key} key={service._key}>
        <span className="service-number">{String(index + 1).padStart(2, '0')}</span><h2>{service.title}</h2>
        <div className="linked-copy">
          {service.descriptionRich ? <RichTextContent value={service.descriptionRich} /> : <Paragraphs text={service.description} />}
          <div className="service-actions">
            {service.pagePath && service.pageLinkLabel && <a className="text-link" href={service.pagePath}><span className="text-link-label">{service.pageLinkLabel}</span> <ArrowUpRight size={18} /></a>}
            <a className="text-link" href={`/kontakt/?usluga=${encodeURIComponent(inquiry)}#obrazac`}><span className="text-link-label">Pitajte o ovoj usluzi</span> <ArrowUpRight size={18} /></a>
          </div>
        </div>
      </article>
    })}</section>
    <section className="service-note shell"><PhotoBlock photo={page.photo} eager /><div className="linked-copy">
      <span className="eyebrow">KONTAKT</span><h2>{page.sectionHeading}</h2>
      {page.servicesNote && <RichTextContent value={page.servicesNote} />}
      <p>{page.body}</p><a href="/kontakt/" className="button">Razgovarajmo <ArrowUpRight size={19} /></a>
    </div></section>
  </>
}

function Contact({ page, preview }: { page: PageContent; preview: boolean }) {
  const privacyDetails = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const openPrivacy = () => {
      const details = privacyDetails.current
      if (!details) return
      details.open = true
      details.closest('section')?.scrollIntoView({ block: 'start' })
    }
    const followHash = () => {
      if (window.location.hash === '#privatnost') openPrivacy()
    }
    // A repeated click must reopen the section even when the hash is unchanged.
    const followLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(anchor instanceof HTMLAnchorElement)) return
      const url = new URL(anchor.href)
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search && url.hash === '#privatnost') openPrivacy()
    }
    followHash()
    window.addEventListener('hashchange', followHash)
    document.addEventListener('click', followLink)
    return () => {
      window.removeEventListener('hashchange', followHash)
      document.removeEventListener('click', followLink)
    }
  }, [])
  const email = page.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(page.email) ? page.email : undefined
  return <><section className="page-intro shell contact-intro"><span className="eyebrow">{page.eyebrow}</span><div><div><h1><Heading text={page.heading} /></h1>{page.subheading && <p className="lead">{page.subheading}</p>}</div><p className="lead">{page.intro}</p></div></section><div className={page.coverage ? "contact-layout contact-with-coverage shell" : "contact-layout shell"}><section className="contact-details" aria-label="Kontakt informacije">
    <ContactLink href={phoneLink(page.phone)} className="contact-option"><Phone size={23} /><span><small>NAZOVITE</small><strong>{page.phone || 'Broj telefona uskoro'}</strong></span><ArrowUpRight size={22} /></ContactLink>
    <ContactLink href={whatsappLink(page.whatsapp)} className="contact-option"><MessageCircle size={23} /><span><small>WHATSAPP</small><strong>{page.whatsapp || 'Kontakt uskoro'}</strong></span><ArrowUpRight size={22} /></ContactLink>
    <ContactLink href={email ? `mailto:${email}` : undefined} className="contact-option"><Mail size={23} /><span><small>E-POŠTA</small><strong>{email || 'E-pošta uskoro'}</strong></span><ArrowUpRight size={22} /></ContactLink>
    {(page.address || page.hours) && <div className="location-info">{page.address && <div><MapPin size={21} /><p>{page.address}</p></div>}{page.hours && <div><Clock size={21} /><p>{page.hours}</p></div>}</div>}
    <div className="contact-socials">{(safeLink(page.instagram) || safeLink(page.facebook)) && <><span className="eyebrow">PRATITE NEUROZONE</span><div>{safeLink(page.instagram) && <a className="text-link" href={safeLink(page.instagram)} target="_blank" rel="noreferrer"><Instagram size={19} /> Instagram</a>}{safeLink(page.facebook) && <a className="text-link" href={safeLink(page.facebook)} target="_blank" rel="noreferrer"><Facebook size={19} /> Facebook</a>}</div></>}</div>
  </section>{page.coverage && <CoverageSection coverage={page.coverage} onContact />}<section id="obrazac" className="form-panel"><h2>{page.sectionHeading}</h2><p>{page.body}</p><ContactForm preview={preview} placeholder={page.isPlaceholder !== false} /></section></div><section className="privacy-section shell" id="privatnost"><details ref={privacyDetails}><summary>Privatnost i obrada podataka <Plus size={18} /></summary><div className="prose"><Paragraphs text={page.privacy || ''} /></div></details></section></>
}

function Impressum() {
  return <article className="impressum shell prose">
    <h1>Impressum</h1>
    <h2>Pružatelj usluga</h2>
    <ul>
      <li>NeuroZone, obrt za usluge, vl. Zvonimir Novoselić, Đakovo, Korčulanska 22</li>
      <li>Sjedište: Korčulanska 22, 31400 Đakovo, Hrvatska</li>
      <li>OIB: 20720598703</li>
      <li>Upis: Obrtni registar, Upravni odjel za gospodarstvo i turizam Đakovo, MBO 98770217</li>
    </ul>
    <h2>Kontakt</h2>
    <ul><li>Telefon i WhatsApp: <a href="tel:+385955931871">+385 95 593 1871</a></li><li>E-mail: <a href="mailto:info@neurozone.hr">info@neurozone.hr</a></li></ul>
    <h2>Zaštita osobnih podataka</h2>
    <ul><li>Obrada osobnih podataka opisana je u dijelu „Privatnost“ na stranici <a href="/kontakt/#privatnost">Kontakt</a> (/kontakt/#privatnost).</li></ul>
  </article>
}

function Blog({ posts }: { posts: BlogPost[] }) {
  const firstCoverPostId = posts.find(post => post.cover)?._id
  return <><section className="page-intro shell"><span className="eyebrow">BLOG</span><div><h1>Znanje za<br /><span>bolje kretanje.</span></h1><p className="lead">Tekstovi o fizioterapiji, pokretu i zdravlju.</p></div></section><section className="blog-grid shell" aria-label="Blog objave">{posts.length ? posts.map(post => <article className="blog-card" key={post._id}><a href={`/blog/${post.slug.current}/`}>{post.cover && <PhotoBlock photo={post.cover} eager={post._id === firstCoverPostId} />}<time dateTime={post.publishedAt}>{blogDate(post.publishedAt)}</time><h2>{post.title}</h2><p>{post.excerpt}</p><span className="text-link">Pročitajte više <ArrowUpRight size={19} /></span></a></article>) : <p className="blog-empty">Prve objave stižu uskoro.</p>}</section></>
}

function BlogArticle({ post }: { post: BlogPost }) {
  const firstBodyImageKey = post.cover ? undefined : post.body.find(block => block._type === 'image')?._key
  return <article className="blog-article shell"><header><a href={blogPath} className="text-link">Sve objave <ArrowRight size={18} /></a><time dateTime={post.publishedAt}>{blogDate(post.publishedAt)}</time><h1>{post.title || 'Naslov objave'}</h1><p className="lead">{post.excerpt}</p></header>{post.cover && <PhotoBlock photo={post.cover} eager className="blog-cover" />}<div className="blog-prose prose"><PortableText value={post.body || []} components={{ types: { image: ({ value }) => <PhotoBlock photo={value} eager={value._key === firstBodyImageKey} /> }, marks: { link: ({ value, children }) => { const href = safeLink(value?.href); return href ? <a href={href}>{children}</a> : <>{children}</> } } }} /></div><a href={blogPath} className="text-link">Sve objave <ArrowRight size={18} /></a></article>
}

export function App({ content, page, post, preview = false, locationKey }: { locationKey?: string; content: SiteContent; page?: PublicPageId | 'blog'; post?: BlogPost; preview?: boolean }) {
  const showBlog = preview || Boolean(content.posts?.length)
  if (page === 'blog' && !showBlog) page = undefined
  const landingRoute = landingRoutes.find(route => route.id === page)
  const landingPage = landingRoute && content.landingPages?.[landingRoute.id]
  return <><a className="skip-link" href="#sadrzaj">Preskoči na sadržaj</a><Header current={page} content={content} showBlog={showBlog} /><main id="sadrzaj" tabIndex={-1} key={locationKey}>{page === 'blog' ? post ? <BlogArticle post={post} /> : <Blog posts={content.posts || []} /> : page === 'impressum' ? <Impressum /> : page === 'home' ? <Home content={content} /> : page === 'about' ? <About page={content.about} /> : page === 'services' ? <Services page={content.services} /> : page === 'contact' ? <Contact page={content.contact} preview={preview} /> : landingRoute && landingPage ? <LandingPage route={landingRoute} page={landingPage} contact={content.contact} /> : <section className="not-found shell"><span className="eyebrow">404</span><h1>Ovdje nema stranice.</h1><p>Vratite se na naslovnu i pronađite ono što tražite.</p><a href="/" className="button">Na naslovnu <ArrowRight size={19} /></a></section>}</main><Footer content={content} showBlog={showBlog} /><nav className="quick-contact" aria-label="Brzi kontakt"><a className="button" href="tel:+385955931871"><Phone size={18} />Nazovite</a><a className="button" href="https://wa.me/385955931871"><MessageCircle size={18} />WhatsApp</a></nav><CookieConsent />{(page === 'home' || page === 'about' || page === 'services' || page === 'contact') && content[page].isPlaceholder !== false && <div className="demo-note">Ogledni sadržaj · tekst i fotografije bit će zamijenjeni.</div>}</>
}
