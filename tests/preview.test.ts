import test from 'node:test'
import assert from 'node:assert/strict'
import { previewSizing } from '../studio/previewSizing'

for (const width of [1280, 390]) {
  test(`${width}px preview settles when scrollbar changes available width`, () => {
    let availableWidth = 511
    const history: number[] = []
    for (let cycle = 0; cycle < 12; cycle++) {
      const { scale, frameHeight } = previewSizing({ width: availableWidth, height: 600 }, width)
      availableWidth = frameHeight * scale > 600 ? 496 : 511
      history.push(availableWidth)
    }
    assert.equal(new Set(history.slice(-4)).size, 1, `Preview keeps resizing: ${history.join(' → ')}`)
  })
}

test('scaled preview stays within the available height, including short panes', () => {
  for (const width of [390, 1280]) {
    for (const availableWidth of [280, 496, 511, 700, 1280]) {
      for (const height of [180, 350, 600, 721]) {
        const { scale, frameHeight } = previewSizing({ width: availableWidth, height }, width)
        assert.ok(frameHeight * scale <= height)
        assert.ok(width * scale <= availableWidth)
      }
    }
  }
})
