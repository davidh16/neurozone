import { landingRoutes, type Coverage, type LandingPageContent, type LandingTable, type RichText } from '../src/landing-pages'
import type { PageContent, PageId } from '../src/content'
import source from './seo-round-two.json'

export function seoLandingDocuments(modifiedDate: string): LandingPageContent[] {
  return landingRoutes.map(route => {
    const { heading, title, description, label, markdown } = source.pages[route.path]
    const [article = '', cta = ''] = markdown.split('\n## Dogovorite prvi dolazak\n\n')
    const [bodyAndAuthor = '', related = ''] = article.split('\n**Povezano**\n\n')
    const authorStart = bodyAndAuthor.indexOf('**Tekst napisao i provjerio:**')
    const author = bodyAndAuthor.slice(authorStart).trimEnd()
    const [headingLine, intro, ...bodySections] = bodyAndAuthor.slice(0, authorStart).trimEnd().split('\n\n')
    const summaryLines: string[] = []
    while (bodySections[0]?.startsWith('>')) summaryLines.push(bodySections.shift()!)
    if (headingLine !== `# ${heading}` || label !== route.label || !intro || !related || !cta || !author.endsWith('{datum objave}')) {
      throw new Error(`Invalid landing page source: ${route.path}`)
    }

    return {
      _id: route.id,
      _type: 'landingPage',
      heading,
      title,
      description,
      intro: portableText(intro),
      ...(summaryLines.length ? { summary: portableText(summaryLines.join('\n').replace(/^> ?/gm, '').replace(/^\*\*Ukratko\*\*\n+/, '')) } : {}),
      body: bodySections.flatMap<LandingPageContent['body'][number]>((section, sectionIndex) => {
        const key = `section-${sectionIndex}`
        if (!section.startsWith('|')) return portableText(section, key)
        const rows = section.split('\n').map((row, rowIndex) => ({ _type: 'row' as const, _key: `row-${rowIndex}`, cells: row.split('|').slice(1, -1).map(cell => cell.trim()) }))
        rows.splice(1, 1)
        return [{ _type: 'landingTable', _key: key, rows }] satisfies LandingTable[]
      }),
      author: portableText(author.replace('{datum objave}', '')),
      modifiedDate,
      related: portableText(related),
      ctaHeading: 'Dogovorite prvi dolazak',
      ctaBody: portableText(cta),
    }
  })
}

export function seoExistingPageChanges(content: Record<PageId, PageContent>, strict = true): Record<PageId, Partial<PageContent>> {
  const [coverageHeading, coverageIntro, ...coverageSections] = source.coverage.split('\n\n')
  const coverage: Coverage = {
    heading: coverageHeading.slice(3),
    intro: coverageIntro,
    groups: coverageSections.slice(0, 2).map((section, groupIndex) => {
      const match = /^\[([^\]]+)\]\(([^)]+)\)\n- (.+)$/.exec(section)
      if (!match) throw new Error('Invalid coverage group')
      return { _type: 'coverageGroup' as const, _key: `city-${groupIndex}`, label: match[1], path: match[2], places: match[3].split(', ') }
    }),
    closing: portableText(coverageSections[2]),
  }
  const [homeHeading, homeIntro] = source.homeServices.split('\n\n')
  const [serviceHeading, ...serviceDescription] = source.neurologicalService.split('\n\n')
  const services = (content.services.services || []).filter(service => service._key !== 'neuroloska').map(service => {
    const serviceTitle = service.title.trim().toLowerCase()
    if (serviceTitle === 'bobath koncept' || serviceTitle === 'pnf') {
      const bobath = serviceTitle === 'bobath koncept'
      return { ...service, pagePath: bobath ? '/bobath-terapija/' : '/pnf-terapija/', pageLinkLabel: bobath ? 'Više o Bobath terapiji' : 'Više o PNF terapiji' }
    }

    return service
  })
  if (strict && services.filter(service => service.pagePath === '/bobath-terapija/' || service.pagePath === '/pnf-terapija/').length !== 2) {
    throw new Error('Bobath and PNF services must both exist before import')
  }

  const aboutLinks = [
    { context: 'usmjerenja prema neurološkoj rehabilitaciji', term: 'neurološkoj rehabilitaciji', path: '/neuroloska-rehabilitacija-u-kuci/' },
    { context: 'osnovni Bobath tečaj za odrasle', term: 'osnovni Bobath tečaj za odrasle', path: '/bobath-terapija/' },
    { context: 'PNF edukacija, razine 1 i 2', term: 'PNF edukacija, razine 1 i 2', path: '/pnf-terapija/' },
    { context: 'vratio sam se u Đakovo', term: 'Đakovo', path: '/fizioterapija-u-kuci-djakovo/' },
  ]
  let aboutMarkdown = content.about.body
  for (const { context, term, path } of aboutLinks) {
    const match = new RegExp(context, 'iu').exec(aboutMarkdown)
    if (!match) {
      if (strict && !content.about.bodyRich) throw new Error(`About text missing: ${context}`)
      continue
    }

    aboutMarkdown = aboutMarkdown.replace(match[0], match[0].replace(new RegExp(term, 'iu'), original => `[${original}](${path})`))
  }

  return {
    home: {
      servicesHeading: homeHeading.slice(3),
      servicesIntro: portableText(homeIntro),
      ctaHeading: 'Dogovorite dolazak',
      ctaText: content.home.ctaText || content.home.ctaHeading?.replaceAll('\n', ' '),
    },
    about: {
      bodyRich: content.about.bodyRich || portableText(aboutMarkdown, 'about', /\n\s*\n/),
      credentials: portableText(source.credentials),
      ctaHeading: 'Dogovorite dolazak',
      ctaText: content.about.ctaText || content.about.ctaHeading?.replaceAll('\n', ' '),
    },
    services: {
      title: 'Usluge fizioterapije u kući | Neurozone',
      description: 'Pregled usluga fizioterapije u kući: neurološka rehabilitacija, Bobath i PNF terapija. Đakovo, Osijek i okolica. Odaberite uslugu i saznajte više.',
      introRich: portableText(source.servicesIntro),
      servicesNote: portableText(source.servicesNote),
      services: [{
        _key: 'neuroloska',
        _type: 'service',
        title: serviceHeading.slice(3),
        description: serviceDescription.join('\n\n').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'),
        descriptionRich: portableText(serviceDescription.join('\n\n')),
        pagePath: '/neuroloska-rehabilitacija-u-kuci/',
        pageLinkLabel: 'Više o neurološkoj rehabilitaciji u kući',
      }, ...services],
    },
    contact: { coverage },
  }
}

function portableText(markdown: string, keyPrefix = 'block', paragraphBreak = /\n(?:\s*\n)?/): RichText {
  return markdown.split(paragraphBreak).filter(Boolean).map((line, lineIndex) => {
    const style = line.startsWith('### ') ? 'h3' : line.startsWith('## ') ? 'h2' : 'normal'
    const listItem = line.startsWith('- ') ? 'bullet' : undefined
    const text = line.replace(/^(?:#{2,3} |- )/, '')
    const markDefs: NonNullable<RichText[number]['markDefs']> = []
    const children: RichText[number]['children'] = []
    let offset = 0
    let strong = false

    const span = (spanText: string, linkKey?: string) => {
      const marks = [...(strong ? ['strong'] : []), ...(linkKey ? [linkKey] : [])]
      if (spanText) children.push({ _type: 'span', _key: `span-${children.length}`, text: spanText, marks })
    }
    for (const match of text.matchAll(/\*\*|\[([^\]]+)\]\(([^)]+)\)/g)) {
      span(text.slice(offset, match.index))
      if (match[0] === '**') {
        strong = !strong
      } else {
        const key = `link-${markDefs.length}`
        markDefs.push({ _type: 'internalLink', _key: key, href: match[2] })
        span(match[1], key)
      }
      offset = match.index + match[0].length
    }

    if (strong) throw new Error(`Unclosed bold marker: ${text}`)
    span(text.slice(offset))
    return { _type: 'block', _key: `${keyPrefix}-${lineIndex}`, style, children, markDefs, ...(listItem ? { listItem, level: 1 } : {}) }
  })
}
