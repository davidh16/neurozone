import { defineArrayMember, defineField, defineType } from 'sanity'
import { validBlogSlug } from '../src/blog'

const photoFields = [
  defineField({ name: 'alt', title: 'Opis fotografije za čitače zaslona', type: 'string', validation: rule => rule.required() }),
  defineField({ name: 'caption', title: 'Natpis uz fotografiju', type: 'string' }),
]

export const blogPostSchema = defineType({
  name: 'blogPost', title: 'Blog objava', type: 'document',
  initialValue: () => ({ publishedAt: new Date().toISOString() }),
  orderings: [{ title: 'Najnovije prvo', name: 'newest', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'excerpt', media: 'cover' } },
  fields: [
    defineField({ name: 'title', title: 'Naslov', type: 'string', validation: rule => rule.required().max(150) }),
    defineField({ name: 'slug', title: 'Adresa objave', type: 'slug', options: { source: 'title', maxLength: 96, slugify: input => input.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 96).replace(/-$/, '') }, description: 'Kliknite Generate nakon unosa naslova. Adresu zadržite nakon objave.', validation: rule => rule.required().custom(value => !value?.current || validBlogSlug.test(value.current) ? true : 'Koristite mala slova, brojeve i spojnice.') }),
    defineField({ name: 'excerpt', title: 'Kratki opis', type: 'text', rows: 3, validation: rule => rule.required().max(300) }),
    defineField({ name: 'publishedAt', title: 'Datum objave', type: 'datetime', description: 'Datum služi za prikaz i redoslijed. Gumb Objavi odmah objavljuje članak.', validation: rule => rule.required() }),
    defineField({ name: 'cover', title: 'Naslovna fotografija', type: 'image', options: { hotspot: true }, fields: photoFields }),
    defineField({ name: 'body', title: 'Sadržaj objave', type: 'array', validation: rule => rule.required().min(1), of: [
      defineArrayMember({ type: 'block', styles: [{ title: 'Tekst', value: 'normal' }, { title: 'Naslov', value: 'h2' }, { title: 'Podnaslov', value: 'h3' }, { title: 'Citat', value: 'blockquote' }], lists: [{ title: 'Oznake', value: 'bullet' }, { title: 'Brojevi', value: 'number' }], marks: { decorators: [{ title: 'Podebljano', value: 'strong' }, { title: 'Kurziv', value: 'em' }], annotations: [{ name: 'link', title: 'Poveznica', type: 'object', fields: [defineField({ name: 'href', title: 'Adresa', type: 'url', validation: rule => rule.required().uri({ scheme: ['https'] }) })] }] } }),
      defineArrayMember({ type: 'image', title: 'Fotografija', options: { hotspot: true }, fields: photoFields }),
    ] }),
  ],
})
