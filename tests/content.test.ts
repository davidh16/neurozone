import assert from 'node:assert/strict'
import { test } from 'node:test'
import { imageUrl, normalizePage, pageFromPath, phoneLink, safeLink, whatsappLink } from '../src/content'
import { demoContent } from '../src/demo-content'

test('maps only the four Croatian routes', () => {
  assert.equal(pageFromPath('/'), 'home')
  assert.equal(pageFromPath('/o-meni'), 'about')
  assert.equal(pageFromPath('/usluge/'), 'services')
  assert.equal(pageFromPath('/kontakt/'), 'contact')
  assert.equal(pageFromPath('/en/'), undefined)
})

test('cleared CMS fields do not silently restore demo content', () => {
  const page = normalizePage({ heading: 'New heading' }, demoContent.contact)
  assert.equal(page.heading, 'New heading')
  assert.equal(page.email, '')
  assert.equal(page.body, '')
  assert.equal(imageUrl(page.photo), '')
  assert.deepEqual(normalizePage({}, demoContent.services).services, [])
})

test('contact URLs reject executable schemes and invalid telephone numbers', () => {
  assert.equal(safeLink('javascript:alert(1)'), undefined)
  assert.equal(safeLink('http://example.com'), undefined)
  assert.equal(phoneLink('+385 (91) 123-4567'), 'tel:+385911234567')
  assert.equal(whatsappLink('+385 91 1234567'), 'https://wa.me/385911234567')
  assert.equal(phoneLink('call me'), undefined)
})

test('photos permit local assets and the Sanity CDN only', () => {
  assert.equal(imageUrl({ alt: '', src: 'https://other.example/photo.jpg' }), '')
  assert.equal(imageUrl({ alt: '', src: '/images/example.jpg' }), '/images/example.jpg')
  assert.match(imageUrl({ alt: '', asset: { _ref: 'image-abcdef-100x200-jpg' } }, 'project'), /^https:\/\/cdn.sanity.io\/images\/project\/production\/abcdef-100x200.jpg/)
})
