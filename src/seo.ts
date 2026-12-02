export function structuredData(about = false) {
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
        jobTitle: 'Prvostupnik fizioterapije',
        worksFor: { '@id': 'https://neurozone.hr/#praksa' },
        knowsAbout: ['Bobath koncept', 'PNF', 'Neurološka rehabilitacija'],
      }] : []),
    ],
  }
}
