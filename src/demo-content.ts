import type { SiteContent } from './content'

const paragraph = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'

export const demoContent: SiteContent = {
  home: {
    _id: 'home', _type: 'homePage', title: 'Neurozone — Fizioterapija',
    description: 'Neurozone — fizioterapija. Upoznajte Zvonimira, pregledajte usluge i javite se.',
    eyebrow: 'NEUROZONE · FIZIOTERAPIJA', heading: 'Lorem ipsum.\nDolor sit amet.',
    intro: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation.',
    sectionHeading: 'Lorem ipsum,\ndolor sit amet.', body: paragraph,
    ctaHeading: 'Lorem ipsum.\nDolor sit amet.', servicesHeading: 'Lorem ipsum\ndolor.',
    photo: { src: '/images/therapy-hero.jpg', alt: 'Ilustracija fizioterapijskog tretmana u svijetlom prostoru', caption: 'Ilustrativna fotografija' },
    isPlaceholder: true,
  },
  about: {
    _id: 'about', _type: 'aboutPage', title: 'O meni — Neurozone',
    description: 'Upoznajte Zvonimira i njegov pristup fizioterapiji.',
    eyebrow: 'O MENI', heading: 'Zvonimir.\nLorem ipsum.',
    intro: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean commodo ligula eget dolor.',
    sectionHeading: 'Lorem ipsum dolor sit amet.', body: `${paragraph}\n\n${paragraph}`,
    ctaHeading: 'Lorem ipsum.\nDolor sit amet.',
    photo: { src: '/images/hand-therapy.jpg', alt: 'Ilustrativni detalj vježbe za šaku uz podršku terapeuta', caption: 'Ilustrativna fotografija · mjesto za Zvonimirovu fotografiju' },
    isPlaceholder: true,
  },
  services: {
    _id: 'services', _type: 'servicesPage', title: 'Usluge — Neurozone',
    description: 'Pregled fizioterapijskih usluga Neurozone.',
    eyebrow: 'USLUGE', heading: 'Lorem ipsum.\nKorak za vas.', intro: paragraph,
    sectionHeading: 'Imate pitanje?', body: 'Za više informacija o uslugama javite se Zvonimiru.',
    photo: { src: '/images/therapy-detail.jpg', alt: 'Ilustrativna vježba fine motorike s terapijskim materijalom', caption: 'Ilustrativna fotografija' },
    services: [
      { _key: 'service-1', title: 'Lorem ipsum dolor', description: paragraph },
      { _key: 'service-2', title: 'Consectetur adipiscing', description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec vitae sapien ut libero venenatis faucibus.' },
      { _key: 'service-3', title: 'Sed do eiusmod', description: paragraph },
    ],
    isPlaceholder: true,
  },
  contact: {
    _id: 'contact', _type: 'contactPage', title: 'Kontakt — Neurozone',
    description: 'Kontaktirajte Neurozone telefonom, WhatsAppom ili e-poštom.',
    eyebrow: 'KONTAKT', heading: 'Razgovor je\nprvi korak.',
    intro: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Javite se putem kanala koji vam najviše odgovara.',
    sectionHeading: 'Pošaljite poruku', body: 'Napišite kratku poruku i svoje kontakt podatke.',
    photo: { src: '/images/therapy-detail.jpg', alt: 'Detalj vježbe šake', caption: 'Ilustrativna fotografija' },
    email: 'info@neurozone.hr', phone: '', whatsapp: '', address: '', hours: '', instagram: '', facebook: '',
    footerText: 'Lorem ipsum dolor sit amet.',
    privacy: 'Ogledni tekst. Prije aktiviranja obrasca potrebno je unijeti podatke voditelja obrade, svrhu i pravnu osnovu obrade, primatelje, rok čuvanja i način ostvarivanja prava.',
    isPlaceholder: true,
  },
}
