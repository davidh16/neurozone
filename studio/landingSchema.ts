import { defineArrayMember, defineField, defineType } from 'sanity'
import { landingRoutes } from '../src/landing-pages'

export function richTextMembers() {
  return [defineArrayMember({
    type: 'block',
    styles: [{ title: 'Odlomak', value: 'normal' }, { title: 'Podnaslov H2', value: 'h2' }, { title: 'Podnaslov H3', value: 'h3' }],
    lists: [{ title: 'Popis', value: 'bullet' }],
    marks: {
      decorators: [{ title: 'Podebljano', value: 'strong' }],
      annotations: [defineArrayMember({
        name: 'internalLink', title: 'Unutarnja poveznica', type: 'object',
        fields: [defineField({ name: 'href', title: 'Putanja', type: 'string', validation: rule => rule.required().regex(/^\/(?:[a-z0-9-]+\/)?(?:#[a-z0-9-]+)?$/) })],
      })],
    },
  })]
}

export const landingPageSchema = defineType({
  name: 'landingPage',
  title: 'Podstranica',
  type: 'document',
  preview: { select: { title: 'heading', subtitle: 'title' } },
  fields: [
    defineField({ name: 'heading', title: 'Glavni naslov', type: 'string', validation: rule => rule.required() }),
    defineField({ name: 'title', title: 'Naslov u tražilicama', type: 'string', validation: rule => rule.required() }),
    defineField({ name: 'description', title: 'Opis u tražilicama', type: 'text', rows: 3, validation: rule => rule.required() }),
    defineField({ name: 'intro', title: 'Uvod', type: 'array', of: richTextMembers(), validation: rule => rule.required().min(1) }),
    defineField({ name: 'summary', title: 'Ukratko', type: 'array', of: richTextMembers() }),
    defineField({
      name: 'body', title: 'Sadržaj', type: 'array', of: [
        ...richTextMembers(),
        defineArrayMember({
          name: 'landingTable', title: 'Tablica', type: 'object',
          fields: [defineField({
            name: 'rows', title: 'Redovi (prvi je zaglavlje)', type: 'array', validation: rule => rule.required().min(2),
            of: [defineArrayMember({
              name: 'row', title: 'Redak', type: 'object',
              fields: [defineField({ name: 'cells', title: 'Ćelije', type: 'array', of: [{ type: 'string' }], validation: rule => rule.required().length(3) })],
              preview: { select: { title: 'cells.0', subtitle: 'cells.1' } },
            })],
          })],
          preview: { prepare: () => ({ title: 'Tablica' }) },
        }),
      ], validation: rule => rule.required().min(1),
    }),
    defineField({ name: 'author', title: 'Potpis autora (bez datuma)', type: 'array', of: richTextMembers(), validation: rule => rule.required().length(1) }),
    defineField({ name: 'modifiedDate', title: 'Datum zadnje izmjene sadržaja', type: 'date', validation: rule => rule.required() }),
    defineField({ name: 'related', title: 'Povezano', type: 'array', of: richTextMembers(), validation: rule => rule.required().min(1) }),
    defineField({ name: 'ctaHeading', title: 'Naslov završnog poziva', type: 'string', validation: rule => rule.required() }),
    defineField({ name: 'ctaBody', title: 'Tekst završnog poziva', type: 'array', of: richTextMembers(), validation: rule => rule.required().min(1) }),
  ],
})

export function coverageField() {
  return defineField({
    name: 'coverage', title: 'Gdje dolazim', type: 'object', group: 'content',
    fields: [
      defineField({ name: 'heading', title: 'Naslov', type: 'string' }),
      defineField({ name: 'intro', title: 'Uvod', type: 'text', rows: 2 }),
      defineField({
        name: 'groups', title: 'Područja', type: 'array',
        of: [defineArrayMember({
          name: 'coverageGroup', title: 'Područje', type: 'object',
          fields: [
            defineField({ name: 'label', title: 'Tekst poveznice', type: 'string' }),
            defineField({ name: 'path', title: 'Stranica', type: 'string', options: { list: landingRoutes.filter(route => 'city' in route).map(route => ({ title: route.label, value: route.path })) } }),
            defineField({ name: 'places', title: 'Mjesta', type: 'array', of: [{ type: 'string' }] }),
          ],
        })],
      }),
      defineField({ name: 'closing', title: 'Završna rečenica', type: 'array', of: richTextMembers() }),
    ],
  })
}
