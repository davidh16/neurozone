export const sharingImage = {
  url: 'https://neurozone.hr/images/neurozone-og.png',
  width: 1200,
  height: 630,
}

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
        knowsAbout: ['Bobath koncept', 'PNF', 'Neurološka rehabilitacija'],
      }] : []),
    ],
  }
}
