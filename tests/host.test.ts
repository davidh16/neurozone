import assert from 'node:assert/strict'
import { test } from 'node:test'
import { onRequest } from '../functions/_middleware'

test('www redirects to the canonical host while preserving the path and query', async () => {
  const response = await onRequest({ request: new Request('https://www.neurozone.hr/kontakt/?usluga=test'), next: async () => { throw new Error('Redirect must not serve assets') } })
  assert.equal(response.status, 301)
  assert.equal(response.headers.get('Location'), 'https://neurozone.hr/kontakt/?usluga=test')
})

test('the canonical host and Pages preview hosts continue without a redirect', async () => {
  for (const hostname of ['neurozone.hr', 'neurozone.pages.dev', 'localhost']) {
    const expected = new Response('content')
    assert.equal(await onRequest({ request: new Request(`https://${hostname}/preview/`), next: async () => expected }), expected)
  }
})
