import type { PortableTextBlock } from '@portabletext/react'

export const landingRoutes = [
  { id: 'landing-osijek', path: '/fizioterapija-u-kuci-osijek/', label: 'Fizioterapija u kući Osijek', city: 'Osijek', serviceType: 'Fizioterapija u kući' },
  { id: 'landing-djakovo', path: '/fizioterapija-u-kuci-djakovo/', label: 'Fizioterapija u kući Đakovo', city: 'Đakovo', serviceType: 'Fizioterapija u kući' },
  { id: 'landing-stroke', path: '/rehabilitacija-nakon-mozdanog-udara/', label: 'Rehabilitacija nakon moždanog udara', parent: '/neuroloska-rehabilitacija-u-kuci/', serviceType: 'Neurološka rehabilitacija', inquiry: 'neuroloska' },
  { id: 'landing-brain-injury', path: '/rehabilitacija-nakon-ozljede-mozga/', label: 'Rehabilitacija nakon ozljede mozga', parent: '/neuroloska-rehabilitacija-u-kuci/', serviceType: 'Neurološka rehabilitacija', inquiry: 'neuroloska' },
  { id: 'landing-neurological', path: '/neuroloska-rehabilitacija-u-kuci/', label: 'Neurološka rehabilitacija u kući', parent: '/usluge/', serviceType: 'Neurološka rehabilitacija', inquiry: 'neuroloska' },
  { id: 'landing-bobath', path: '/bobath-terapija/', label: 'Bobath terapija', parent: '/usluge/', serviceName: 'Bobath terapija u kući', serviceType: 'Bobath terapija', inquiry: 'bobath' },
  { id: 'landing-pnf', path: '/pnf-terapija/', label: 'PNF terapija', parent: '/usluge/', serviceName: 'PNF terapija u kući', serviceType: 'PNF terapija', inquiry: 'pnf' },
  { id: 'landing-hzzo', path: '/fizioterapija-u-kuci-hzzo-ili-privatno/', label: 'Fizioterapija u kući: HZZO ili privatno' },
  { id: 'landing-faq', path: '/cesta-pitanja/', label: 'Česta pitanja', accordion: true },
] as const

export type LandingRoute = typeof landingRoutes[number]
export type LandingPageId = LandingRoute['id']
export type Coverage = {
  heading: string
  intro: string
  groups: { _type?: 'coverageGroup'; _key: string; label: string; path: string; places: string[] }[]
  closing: RichText
}
export type RichText = PortableTextBlock[]
export type LandingPageContent = {
  _id: LandingPageId
  _type: 'landingPage'
  _rev?: string
  _updatedAt?: string
  heading: string
  title: string
  description: string
  intro: RichText
  summary?: RichText
  body: (PortableTextBlock | LandingTable)[]
  author: RichText
  modifiedDate: string
  related: RichText
  ctaHeading: string
  ctaBody: RichText
}
export type LandingTable = {
  _type: 'landingTable'
  _key: string
  rows: { _type?: 'row'; _key: string; cells: string[] }[]
}

export function landingBreadcrumbs(route: LandingRoute) {
  const parentPath = 'parent' in route ? route.parent : undefined
  const parent = landingRoutes.find(candidate => candidate.path === parentPath)
  return [
    { label: 'Naslovna', path: '/' },
    ...(parent ? [parent] : parentPath === '/usluge/' ? [{ label: 'Usluge', path: '/usluge/' }] : []),
    route,
  ]
}

export function contentDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return `${day}. ${month}. ${year}.`
}
