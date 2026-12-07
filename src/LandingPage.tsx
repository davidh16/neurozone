import { PortableText, toPlainText, type PortableTextComponents } from '@portabletext/react'
import { ArrowUpRight, MessageCircle, Minus, Phone, Plus } from 'lucide-react'
import { phoneLink, whatsappLink, type PageContent } from './content'
import { contentDate, landingBreadcrumbs, type Coverage, type LandingPageContent, type LandingRoute, type LandingTable } from './landing-pages'

const richTextComponents: PortableTextComponents = {
  marks: {
    internalLink: ({ children, value }) => /^\/(?:[a-z0-9-]+\/)?(?:#[a-z0-9-]+)?$/.test(value?.href || '')
      ? <a href={value.href}>{children}</a>
      : <>{children}</>,
  },
  types: {
    landingTable: ({ value }: { value: LandingTable }) => {
      const [header, ...body] = value.rows
      if (!header) return null
      return <table className="landing-table">
        <thead><tr>{header.cells.map((cell, cellIndex) => <th key={cellIndex} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{body.map(row => <tr key={row._key}>{row.cells.map((cell, cellIndex) => cellIndex === 0
          ? <th key={cellIndex} scope="row">{cell}</th>
          : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    },
  },
}

export function RichTextContent({ value }: { value: LandingPageContent['body'] }) {
  return <PortableText value={value} components={richTextComponents} />
}

function AccordionContent({ body }: { body: LandingPageContent['body'] }) {
  type Block = LandingPageContent['body'][number]
  const sections: { question?: Block; blocks: Block[] }[] = []
  let section = { blocks: [] as Block[], question: undefined as Block | undefined }

  for (const block of body) {
    const style = 'style' in block ? block.style : undefined
    if (style === 'h2' || style === 'h3') {
      if (section.question || section.blocks.length) sections.push(section)
      section = { blocks: [], question: style === 'h3' ? block : undefined }
      if (style === 'h3') continue
    }

    section.blocks.push(block)
  }

  if (section.question || section.blocks.length) sections.push(section)
  const questionComponents: PortableTextComponents = {
    ...richTextComponents,
    block: { h3: ({ children }) => <h3>{children}<Plus size={22} strokeWidth={1.2} aria-hidden="true" /><Minus size={22} strokeWidth={1.2} aria-hidden="true" /></h3> },
  }

  return <>{sections.map(({ question, blocks }) => question
    ? <details className="landing-question" key={question._key}>
        <summary><PortableText value={[question]} components={questionComponents} /></summary>
        <div className="landing-answer"><RichTextContent value={blocks} /></div>
      </details>
    : <RichTextContent key={blocks[0]._key} value={blocks} />)}</>
}

export function CoverageSection({ coverage, onContact = false }: { coverage: Coverage; onContact?: boolean }) {
  return <section className="coverage-section shell prose">
    <h2>{coverage.heading}</h2>
    <p>{coverage.intro}</p>
    <div className="coverage-groups">{coverage.groups.map(group => <div key={group._key}>
      <a href={group.path}>{group.label}</a>
      <ul><li>{group.places.join(', ')}</li></ul>
    </div>)}</div>
    {onContact ? <p>{toPlainText(coverage.closing)}</p> : <RichTextContent value={coverage.closing} />}
  </section>
}

export function LandingPage({ route, page, contact }: { route: LandingRoute; page: LandingPageContent; contact: PageContent }) {
  const breadcrumbs = landingBreadcrumbs(route)
  const phone = phoneLink(contact.phone)
  const whatsapp = whatsappLink(contact.whatsapp)
  const inquiry = 'inquiry' in route ? `?usluga=${route.inquiry}` : ''
  const authorComponents: PortableTextComponents = {
    ...richTextComponents,
    block: { normal: ({ children }) => <p>{children}<time dateTime={page.modifiedDate}>{contentDate(page.modifiedDate)}</time></p> },
  }
  return <article className="landing-page shell">
    <nav className="breadcrumbs" aria-label="Putanja"><ol>{breadcrumbs.map((crumb, crumbIndex) => (
      <li key={crumb.path}>{crumbIndex === breadcrumbs.length - 1
        ? <span aria-current="page">{crumb.label}</span>
        : <a href={crumb.path}>{crumb.label}</a>}</li>
    ))}</ol></nav>
    <header className="landing-heading"><h1>{page.heading}</h1></header>
    <div className="landing-copy prose">
      <div className="lead"><RichTextContent value={page.intro} /></div>
      {page.summary?.length ? <aside className="landing-summary"><strong>Ukratko</strong><RichTextContent value={page.summary} /></aside> : null}
      {'accordion' in route && route.accordion ? <AccordionContent body={page.body} /> : <RichTextContent value={page.body} />}
      <div className="landing-author"><PortableText value={page.author} components={authorComponents} /></div>
      <aside className="landing-related"><strong>Povezano</strong><RichTextContent value={page.related} /></aside>
      <section className="landing-cta">
        <h2>{page.ctaHeading}</h2>
        <RichTextContent value={page.ctaBody} />
        <div className="landing-actions">
          {phone && <a className="button" href={phone}><Phone size={18} />Nazovite</a>}
          {whatsapp && <a className="button" href={whatsapp}><MessageCircle size={18} />WhatsApp</a>}
          <a className="button" href={`/kontakt/${inquiry}#obrazac`}>Pošaljite upit <ArrowUpRight size={18} /></a>
        </div>
      </section>
    </div>
  </article>
}
