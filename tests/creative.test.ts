import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { adPalette, videoOutline } from '../src/content/creative.ts'
import { MARKET_IDS, markets } from '../src/content/markets/index.ts'

const root = new URL('../creatives/', import.meta.url)

test('the palette note lists only colours the ad sources use', () => {
  const sources = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(css|js|mjs|svg|html)$/.test(file))
    .map((file) => readFileSync(new URL(file.replace(/\\/g, '/'), root), 'utf8'))
    .join('\n')
    .toUpperCase()
  for (const { value } of adPalette) assert.ok(sources.includes(value), value)
})

test('every sample language has two images with the alt text written for them', () => {
  const alt = JSON.parse(readFileSync(new URL('alt.json', root), 'utf8')) as Record<string, string>
  for (const id of MARKET_IDS) {
    for (const sample of markets[id].samples) {
      for (const art of sample.artwork) {
        assert.ok(existsSync(new URL(`../public/creative-assets/${art.file}.png`, import.meta.url)), art.file)
        assert.equal(art.alt, alt[`${art.file}.png`], art.file)
      }
    }
  }
})

test('the video scenes run without gaps to 23 seconds', () => {
  let end = 0
  for (const { from, to } of videoOutline.scenes) {
    assert.equal(from, end)
    assert.ok(to > from)
    end = to
  }
  assert.equal(end, 23)
})
