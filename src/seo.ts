import { landingBreadcrumbs, type Coverage, type LandingPageContent, type LandingRoute } from './landing-pages'

type LandingSeo = { route: LandingRoute; document: LandingPageContent; coverage?: Coverage; origin: string }

export const sharingImage = {
  url: 'https://neurozone.hr/images/neurozone-og.png',
  width: 1200,
  height: 630,
}

export function structuredData(about = false, landing?: LandingSeo) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Physiotherapy',
        '@id': 'https://neurozone.hr/#praksa',
        name: 'Neurozone',
        legalName: 'NeuroZone, obrt za usluge, vl. Zvonimir Novoselić',
        url: 'https://neurozone.hr/',
        logo: 'https://neurozone.hr/images/neurozone-logo.svg',
        image: sharingImage.url,
        sameAs: [
          'https://www.instagram.com/neurozone.hr/',
          'https://www.facebook.com/profile.php?id=61595745431702',
          'https://maps.google.com/?cid=5041604228267758854',
        ],
        telephone: '+385955931871',
        email: 'info@neurozone.hr',
        address: { '@type': 'PostalAddress', addressLocality: 'Đakovo', postalCode: '31400', addressCountry: 'HR' },
        areaServed: [{ '@type': 'City', name: 'Đakovo' }, { '@type': 'City', name: 'Osijek' }],
        founder: { '@id': 'https://neurozone.hr/o-meni/#zvonimir' },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://neurozone.hr/#web',
        url: 'https://neurozone.hr/',
        name: 'Neurozone',
        inLanguage: 'hr',
        publisher: { '@id': 'https://neurozone.hr/#praksa' },
      },
      ...(about ? [{
        '@type': 'Person',
        '@id': 'https://neurozone.hr/o-meni/#zvonimir',
        name: 'Zvonimir Novoselić',
        image: 'https://cdn.sanity.io/images/skz755h6/production/18cfa91bd741ee5e411b192e8c9ba3609fb887a3-1066x1600.jpg',
        jobTitle: 'Prvostupnik fizioterapije',
        worksFor: { '@id': 'https://neurozone.hr/#praksa' },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Zdravstveno veleučilište u Zagrebu' },
        knowsAbout: ['Bobath koncept', 'PNF', 'Neurološka rehabilitacija', 'Rehabilitacija nakon moždanog udara', 'Fizioterapija u kući'],
        hasCredential: [
          { '@type': 'EducationalOccupationalCredential', name: 'Odobrenje za samostalan rad', credentialCategory: 'licenca', recognizedBy: { '@type': 'Organization', name: 'Hrvatska komora fizioterapeuta' }, dateCreated: '2021-01' },
          { '@type': 'EducationalOccupationalCredential', name: 'Osnovni Bobath tečaj za odrasle', credentialCategory: 'certifikat', recognizedBy: { '@type': 'Organization', name: 'International Bobath Instructors Training Association (IBITA)' }, dateCreated: '2024' },
          { '@type': 'EducationalOccupationalCredential', name: 'PNF edukacija, 1. i 2. stupanj', credentialCategory: 'certifikat', recognizedBy: { '@type': 'Organization', name: 'International PNF Association (IPNFA)' }, dateCreated: '2021' },
        ],
      }] : []),
      ...(landing ? landingStructuredData(landing) : []),
    ],
  }
}

function landingStructuredData({ route, document, coverage, origin }: LandingSeo) {
  const canonical = `${origin}${route.path}`
  const breadcrumbId = `${canonical}#mrvice`
  const serviceId = `${canonical}#usluga`
  const city = 'city' in route ? route.city : undefined
  const nearbyPlaces = coverage?.groups.find(group => group.path === route.path)?.places.filter(place => place !== city) || []
  const areaServed = [
    ...(city ? [city] : ['Đakovo', 'Osijek']).map(name => ({ '@type': 'City', name })),
    ...nearbyPlaces.map(name => ({ '@type': 'Place', name })),
  ]
  return [
    {
      '@type': 'WebPage',
      '@id': `${canonical}#stranica`,
      url: canonical,
      name: document.heading,
      inLanguage: 'hr',
      isPartOf: { '@id': 'https://neurozone.hr/#web' },
      breadcrumb: { '@id': breadcrumbId },
      ...('serviceType' in route ? { about: { '@id': serviceId } } : {}),
      author: { '@id': 'https://neurozone.hr/o-meni/#zvonimir' },
      dateModified: document.modifiedDate,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: landingBreadcrumbs(route).map((crumb, crumbIndex) => ({
        '@type': 'ListItem',
        position: crumbIndex + 1,
        name: crumb.label,
        item: `${origin}${crumb.path}`,
      })),
    },
    ...('serviceType' in route ? [{
      '@type': 'Service',
      '@id': serviceId,
      name: 'serviceName' in route ? route.serviceName : document.heading,
      serviceType: route.serviceType,
      url: canonical,
      provider: { '@id': 'https://neurozone.hr/#praksa' },
      areaServed,
    }] : []),
  ]
}
