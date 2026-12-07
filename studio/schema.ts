import { defineArrayMember, defineField, defineType } from 'sanity'
import { demoContent } from '../src/demo-content'
import { pages } from '../src/content'
import { coverageField, richTextMembers } from './landingSchema'
import { landingRoutes } from '../src/landing-pages'
import { ServiceOrder } from './ServiceOrder'

const text = (name: string, title: string, rows = 3) => defineField({ name, title, type: 'text', rows, group: 'content', validation: rule => rule.required() })

export const schemaTypes = pages.map(page => defineType({
  name: `${page.id}Page`, title: page.label, type: 'document',
  groups: [{ name: 'content', title: 'Sadržaj', default: true }, { name: 'photo', title: 'Fotografija' }, { name: 'search', title: 'Tražilice i objava' }],
  initialValue: () => { const { _id, _type, ...values } = demoContent[page.id]; return values },
  preview: { select: { title: 'title' } },
  fields: [
    defineField({ name: 'eyebrow', title: 'Mala oznaka iznad naslova', type: 'string', group: 'content' }),
    text('heading', 'Glavni naslov', 2),
    ...(['about', 'contact'].includes(page.id) ? [defineField({ name: 'subheading', title: 'Tekst ispod glavnog naslova', type: 'text', rows: 2, group: 'content', description: page.id === 'about' ? 'Prikazuje se kao podnaslov H2.' : 'Prikazuje se kao uvodna rečenica.' })] : []),
    { ...text('intro', 'Uvodni tekst'), hidden: ({ document }) => Boolean(document?.introRich) },
    ...(page.id === 'services' ? [
      defineField({ name: 'introRich', title: 'Uvod s poveznicama', type: 'array', group: 'content', of: richTextMembers() }),
      defineField({ name: 'servicesNote', title: 'Poveznice uz poziv na kontakt', type: 'array', group: 'content', of: richTextMembers() }),
    ] : []),
    text('sectionHeading', page.id === 'contact' ? 'Naslov obrasca' : 'Naslov dodatnog odjeljka', 2),
    { ...text('body', page.id === 'contact' ? 'Tekst iznad obrasca' : 'Dodatni tekst', 6), hidden: ({ document }) => Boolean(document?.bodyRich) },
    ...(page.id === 'about' ? [
      defineField({ name: 'bodyRich', title: 'Dodatni tekst s poveznicama', type: 'array', group: 'content', of: richTextMembers() }),
      defineField({ name: 'credentials', title: 'Licenca, edukacije i iskustvo', type: 'array', group: 'content', of: richTextMembers() }),
    ] : []),
    ...(['home', 'about'].includes(page.id) ? [text('ctaHeading', 'Naslov poziva na kontakt', 2), defineField({ name: 'ctaText', title: 'Tekst poziva na kontakt', type: 'text', rows: 2, group: 'content' })] : []),
    ...(page.id === 'home' ? [text('servicesHeading', 'Naslov pregleda usluga', 2), defineField({ name: 'servicesIntro', title: 'Uvod u pregled usluga', type: 'array', group: 'content', of: richTextMembers() })] : []),
    ...(page.id === 'contact' ? [text('footerText', 'Tekst u podnožju svih stranica', 2)] : []),
    ...(page.id === 'services' ? [defineField({
      name: 'services', title: 'Usluge', type: 'array', group: 'content', components: { input: ServiceOrder },
      description: 'Dodajte ili uklonite uslugu. Strelicama ispod popisa promijenite redoslijed. Prve tri objavljene usluge prikazuju se i na naslovnoj.',
      of: [defineArrayMember({ type: 'object', name: 'service', title: 'Usluga', fields: [
        defineField({ name: 'title', title: 'Naziv usluge', type: 'string', validation: rule => rule.required() }),
        defineField({ name: 'description', title: 'Opis usluge', type: 'text', rows: 5, hidden: ({ parent }) => Boolean(parent?.descriptionRich), validation: rule => rule.required() }),
        defineField({ name: 'descriptionRich', title: 'Opis usluge s poveznicama', type: 'array', of: richTextMembers() }),
        defineField({ name: 'pagePath', title: 'Podstranica usluge', type: 'string', options: { list: landingRoutes.filter(route => 'inquiry' in route).map(route => ({ title: route.label, value: route.path })) } }),
        defineField({ name: 'pageLinkLabel', title: 'Tekst poveznice na podstranicu', type: 'string' }),
      ], preview: { select: { title: 'title', subtitle: 'description' } } })],
      validation: rule => rule.required().min(1),
    })] : []),
    ...(page.id === 'contact' ? [...contactFields(), coverageField()] : []),
    defineField({ name: 'photo', title: 'Fotografija', type: 'image', group: 'photo', hidden: page.id === 'contact', options: { hotspot: true }, fields: [
      defineField({ name: 'src', title: 'Ogledna fotografija', type: 'string', hidden: true }),
      defineField({ name: 'alt', title: 'Opis fotografije za čitače zaslona', type: 'string', description: 'Kratko opišite što je na fotografiji.', validation: rule => rule.required() }),
      defineField({ name: 'caption', title: 'Natpis uz fotografiju', type: 'string' }),
    ] }),
    defineField({ name: 'title', title: 'Naslov u tražilicama', type: 'string', group: 'search', validation: rule => rule.required().max(100) }),
    defineField({ name: 'description', title: 'Opis u tražilicama', type: 'text', rows: 3, group: 'search', validation: rule => rule.required().max(300) }),
    defineField({ name: 'isPlaceholder', title: 'Stranica još sadrži ogledni sadržaj', type: 'boolean', group: 'search', description: 'Isključite tek nakon zamjene oglednog teksta i provjere fotografija. Dok je bilo koja stranica ogledna, web-stranica se ne indeksira. Za Kontakt ova oznaka također isključuje slanje obrasca.', initialValue: true }),
  ],
}))

function contactFields() {
  return [
    defineField({ name: 'email', title: 'E-pošta', type: 'string', group: 'content', validation: rule => rule.required().email() }),
    ...(['phone', 'whatsapp'] as const).map(name => defineField({ name, title: name === 'phone' ? 'Telefon' : 'WhatsApp broj', type: 'string', group: 'content', description: 'Međunarodni oblik, npr. +385… Ostavite prazno ako još nije dostupno.', validation: rule => rule.custom(value => !value || /^\+?[0-9\s()-]{6,25}$/.test(value) ? true : 'Unesite valjan telefonski broj.') })),
    defineField({ name: 'address', title: 'Adresa', type: 'text', rows: 2, group: 'content' }),
    defineField({ name: 'hours', title: 'Radno vrijeme / dolazak', type: 'text', rows: 2, group: 'content' }),
    ...(['instagram', 'facebook'] as const).map(name => defineField({ name, title: name === 'instagram' ? 'Instagram poveznica' : 'Facebook poveznica', type: 'url', group: 'content', validation: rule => rule.uri({ scheme: ['https'] }) })),
    defineField({ name: 'privacy', title: 'Privatnost i obrada podataka', type: 'text', rows: 10, group: 'content', description: 'Unesite stvarne informacije prije aktiviranja obrasca. Kontakt i društvene poveznice koriste se i u podnožju svih stranica.', validation: rule => rule.required() }),
  ]
}
