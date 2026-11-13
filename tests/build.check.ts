import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'
import { loadEnv } from 'vite'
import { type SiteContent, pages } from '../src/content'

test('all public routes contain prerendered content and Croatian metadata', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  for (const page of [...pages, ...(content.posts?.length ? [{ path: '/blog/' }] : []), ...(content.posts || []).map(post => ({ path: `/blog/${post.slug.current}/` }))]) {
    const html = await readFile(`dist${page.path}index.html`, 'utf8')
    assert.match(html, /<html lang="hr">/)
    assert.match(html, /<h1>/)
    assert.match(html, /window\.__NEUROZONE__=/)
    assert.match(html, /<link rel="canonical"/)
    assert.match(html, /<meta name="description"/)
    assert.doesNotMatch(html, /<!--page-(html|meta|data)-->/)
  }
})

test('preview is not indexed or preloaded with draft data; fixtures are not deployed', async () => {
  const html = await readFile('dist/preview/index.html', 'utf8')
  assert.match(html, /noindex,nofollow/)
  assert.doesNotMatch(html, /window\.__NEUROZONE__=/)
  await assert.rejects(access('dist/tests/preview.html'))
  const headers = await readFile('dist/_headers', 'utf8')
  assert.match(headers, /frame-ancestors 'self'/)
  const env = { ...loadEnv('', process.cwd(), ''), ...process.env }
  const studioOrigin = env.VITE_STUDIO_ORIGIN || 'http://localhost:3333'
  const ancestors = headers.match(/frame-ancestors ([^;]+)/)?.[1].split(' ') || []
  assert.ok(ancestors.includes(studioOrigin), 'Studio must be permitted to frame previews')
  assert.ok(!ancestors.includes('*'), 'Preview embedding must not allow arbitrary sites')
  if (new URL(studioOrigin).hostname.endsWith('.sanity.studio')) {
    assert.ok(ancestors.includes('https://www.sanity.io'), 'Sanity Dashboard must be permitted as an outer frame')
    assert.ok(ancestors.includes('https://sanity.io'), 'Sanity Dashboard alternate hostname must be permitted')
  }
  assert.match(headers, /\/build-status.json/)
  assert.match(headers, /Cache-Control: no-store/)
})

test('unconfigured production launch fails rather than publishing demo content', () => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/content.ts'], {
    encoding: 'utf8',
    env: { ...process.env, VITE_SANITY_PROJECT_ID: '', ALLOW_PLACEHOLDER_CONTENT: 'false' },
  })
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /Sanity project is required/)
})


test('public Blog routes and links follow published post availability', async () => {
  const content = JSON.parse(await readFile('src/generated/content.json', 'utf8')) as SiteContent
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  for (const page of pages) {
    const html = await readFile(`dist${page.path}index.html`, 'utf8')
    if (content.posts?.length) assert.match(html, /href="\/blog\/"/)
    else assert.doesNotMatch(html, /href="\/blog\/"/)
  }
  if (content.posts?.length) {
    assert.match(sitemap, /<loc>[^<]+\/blog\/<\/loc>/)
    await access('dist/blog/index.html')
  } else {
    assert.doesNotMatch(sitemap, /\/blog\//)
    await assert.rejects(access('dist/blog'))
  }
})
