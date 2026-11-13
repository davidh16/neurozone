import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { App } from '../src/App'
import { blogSlugFromPath, type BlogPost } from '../src/blog'
import { demoContent } from '../src/demo-content'

const post: BlogPost = {
  _id: 'post-one', _type: 'blogPost', title: 'Pokret i zdravlje', slug: { current: 'pokret-i-zdravlje' },
  excerpt: 'Savjeti za svaki dan.', publishedAt: '2026-11-13T12:00:00Z',
  cover: { alt: 'Vježbe', src: '/images/example.jpg' },
  body: [
    { _key: 'heading', _type: 'block', style: 'h2', children: [{ _type: 'span', text: 'Kako početi', marks: [] }], markDefs: [] },
    { _key: 'text', _type: 'block', style: 'normal', children: [{ _type: 'span', text: '<script>tekst</script>', marks: ['strong'] }], markDefs: [] },
    { _key: 'list', _type: 'block', style: 'normal', listItem: 'bullet', level: 1, children: [{ _type: 'span', text: 'Prvi korak', marks: [] }], markDefs: [] },
    { _key: 'link', _type: 'block', style: 'normal', children: [{ _type: 'span', text: 'Poveznica', marks: ['unsafe'] }], markDefs: [{ _key: 'unsafe', _type: 'link', href: 'javascript:alert(1)' }] },
    { _key: 'photo', _type: 'image', alt: 'Pokret', caption: 'Opis vježbe', src: '/images/example.jpg' },
  ],
}

test('the first published post reveals Blog in both navigation menus', () => {
  const html = renderToStaticMarkup(createElement(App, { content: { ...demoContent, posts: [post] }, page: 'blog' }))
  assert.match(html, /href="\/blog\/pokret-i-zdravlje\/"/)
  assert.match(html, /Pokret i zdravlje/)
  assert.match(html, /aria-current="page">Blog/)
  assert.equal((html.match(/>Blog<\/a>/g) || []).length, 2)
})

test('articles render formatted text, lists and photos without executable content', () => {
  const html = renderToStaticMarkup(createElement(App, { content: { ...demoContent, posts: [post] }, page: 'blog', post }))
  assert.match(html, /<h1>Pokret i zdravlje<\/h1>/)
  assert.match(html, /<h2>Kako početi<\/h2>/)
  assert.match(html, /<strong>&lt;script&gt;tekst&lt;\/script&gt;<\/strong>/)
  assert.match(html, /<ul><li>Prvi korak<\/li><\/ul>/)
  assert.match(html, /alt="Pokret"/)
  assert.match(html, /<figcaption>Opis vježbe<\/figcaption>/)
  assert.doesNotMatch(html, /javascript:|<script>/)
})

test('blog paths accept only one safe slug segment', () => {
  assert.equal(blogSlugFromPath('/blog/pokret-i-zdravlje/'), post.slug.current)
  assert.equal(blogSlugFromPath('/blog/pokret-i-zdravlje'), post.slug.current)
  for (const path of ['/blog/', '/blog/../', '/blog/a/b/', '/blog/%2e%2e/', '/blog/A/']) assert.equal(blogSlugFromPath(path), undefined)
})


test('Blog stays hidden before publication and after the last post is unpublished', () => {
  for (const posts of [undefined, []]) {
    const content = { ...demoContent, posts }
    const home = renderToStaticMarkup(createElement(App, { content, page: 'home' }))
    assert.doesNotMatch(home, /href="\/blog\/"/)
    const blog = renderToStaticMarkup(createElement(App, { content, page: 'blog' }))
    assert.match(blog, /Ovdje nema stranice/)
    assert.doesNotMatch(blog, /Prve objave stižu uskoro|href="\/blog\/"/)
  }
})

test('Sanity can preview the Blog before its first post is published', () => {
  const empty = renderToStaticMarkup(createElement(App, { content: demoContent, page: 'blog', preview: true }))
  assert.match(empty, /Prve objave stižu uskoro/)
  const draft = renderToStaticMarkup(createElement(App, { content: { ...demoContent, posts: [post] }, page: 'blog', post, preview: true }))
  assert.match(draft, /<h1>Pokret i zdravlje<\/h1>/)
})
