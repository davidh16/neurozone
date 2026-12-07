import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { hrHRLocale } from '@sanity/locale-hr-hr'
import { blogPostSchema } from './studio/blogSchema'
import { schemaTypes } from './studio/schema'
import { PreviewPane } from './studio/PreviewPane'
import { landingPageSchema } from './studio/landingSchema'
import { landingRoutes } from './src/landing-pages'
import { pages } from './src/content'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
if (!projectId) throw new Error('Dodajte SANITY_STUDIO_PROJECT_ID u .env prije pokretanja uređivača. Upute su u README.md.')

export default defineConfig({
  name: 'neurozone', title: 'Neurozone · Uređivanje', projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [hrHRLocale(), structureTool({
    title: 'Sadržaj',
    defaultDocumentNode: (builder, { schemaType }) => schemaType === 'blogPost' ? builder.document().views([builder.view.form().title('Uredi sadržaj'), builder.view.component(PreviewPane).title('Pretpregled')]) : builder.document(),
    structure: builder => builder.list().title('Neurozone').items(
      [...pages.map(page => builder.listItem().id(page.id).title(page.label).child(
        builder.document().schemaType(`${page.id}Page`).documentId(page.id).title(page.label).views([
          builder.view.form().id('form').title('Uredi sadržaj'),
          builder.view.component(PreviewPane).id('pretpregled').title('Pretpregled'),
        ]).defaultPanes(['form', 'pretpregled']),
      )), builder.listItem().id('landingPages').title('Podstranice').child(
        builder.list().title('Podstranice').items(landingRoutes.map(route => builder.listItem().id(route.id).title(route.label).child(
          builder.document().schemaType('landingPage').documentId(route.id).title(route.label).views([
            builder.view.form().id('form').title('Uredi sadržaj'),
            builder.view.component(PreviewPane).id('pretpregled').title('Pretpregled'),
          ]).defaultPanes(['form', 'pretpregled']),
        ))),
      ), builder.documentTypeListItem('blogPost').title('Blog')],
    ),
  })],
  i18n: { locales: locales => locales.filter(locale => locale.id === 'hr-HR') },
  schema: { types: [...schemaTypes, landingPageSchema, blogPostSchema], templates: templates => templates.filter(template => template.schemaType === 'blogPost') },
  document: {
    newDocumentOptions: options => options.filter(option => option.templateId === 'blogPost'),
    actions: (actions, context) => context.schemaType === 'blogPost' ? actions : actions.filter(action => action.action === 'publish' || action.action === 'discardChanges' || action.action === 'restore'),
  },
})
