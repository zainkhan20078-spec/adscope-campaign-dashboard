/**
 * Render the ten ads in creatives/ad.html to 1080 x 1350 PNGs in public/creative-assets/, then cut each PNG to a
 * palette (plain Node, no extra tools) so that flat art stays small.
 * Run with `npm run creatives`, or `node scripts/export-ads.mjs es-a` to redo only the named ads. Playwright is optional: `npm install --no-save playwright`.
 */
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const names = ['uk-a', 'uk-b', 'es-a', 'es-b', 'us-a', 'us-b', 'ca-en-a', 'ca-en-b', 'ca-fr-a', 'ca-fr-b']
const size = { width: 1080, height: 1350 }
const root = new URL('../', import.meta.url)

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error
  console.error(
    'Playwright is needed to export the ads and is not installed.\n' +
      'Run `npm install --no-save playwright`, then `npm run creatives` again.\n' +
      'With no Edge or Chrome on this machine, also run `npx playwright install chromium`.',
  )
  process.exit(1)
}

// Greyscale antialiasing, so the PNGs carry no coloured fringes around the type.
const args = ['--disable-lcd-text']

async function launch() {
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel, args })
    } catch {
      // That browser is not installed, so try the next one.
    }
  }
  try {
    return await chromium.launch({ args })
  } catch (error) {
    console.error('No browser found. Run `npx playwright install chromium`, then try again.')
    throw error
  }
}

/** The RGB pixels of an 8-bit, non-interlaced PNG, which is what a browser screenshot is. */
function decode(png) {
  const data = []
  let width, height, channels
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at)
    const type = png.toString('latin1', at + 4, at + 8)
    const body = png.subarray(at + 8, at + 8 + length)
    if (type === 'IHDR') {
      width = body.readUInt32BE(0)
      height = body.readUInt32BE(4)
      if (body[8] !== 8 || (body[9] !== 2 && body[9] !== 6) || body[12]) throw new Error('Unexpected PNG format')
      channels = body[9] === 6 ? 4 : 3
    }
    if (type === 'IDAT') data.push(body)
    at += 12 + length
  }
  const raw = inflateSync(Buffer.concat(data))
  const stride = width * channels
  const bytes = Buffer.alloc(stride * height)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x
      const a = x >= channels ? bytes[i - channels] : 0
      const b = y ? bytes[i - stride] : 0
      const c = y && x >= channels ? bytes[i - stride - channels] : 0
      let guess = [0, a, b, (a + b) >> 1][filter]
      if (filter === 4) {
        const [pa, pb, pc] = [Math.abs(b - c), Math.abs(a - c), Math.abs(a + b - 2 * c)]
        guess = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      bytes[i] = raw[y * (stride + 1) + 1 + x] + guess
    }
  }
  const pixels = new Uint32Array(width * height)
  for (let i = 0; i < pixels.length; i++) pixels[i] = bytes.readUIntBE(i * channels, 3)
  return { width, height, pixels }
}

const rgb = (colour) => [colour >> 16, (colour >> 8) & 255, colour & 255]
const distance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
const nearest = (colour, palette) => {
  let best = 0
  for (let i = 1; i < palette.length; i++) if (distance(colour, palette[i]) < distance(colour, palette[best])) best = i
  return best
}

/**
 * A palette for flat art. The colours covering the most pixels (the fills) are kept exactly; the rest, which are
 * mostly antialiased edges, are added farthest first and then settled with k-means. No dithering.
 */
function choosePalette(counts, size) {
  const all = [...counts].sort((a, b) => b[1] - a[1]).map(([colour, count]) => ({ at: rgb(colour), count }))
  const fixed = []
  for (const { at, count } of all) {
    if (fixed.length === 8 || count < 1000) break
    if (fixed.every((other) => distance(at, other) > 100)) fixed.push(at)
  }
  const palette = [...fixed]
  const gap = all.map(({ at }) => Math.min(...palette.map((p) => distance(at, p))))
  while (palette.length < Math.min(size, all.length)) {
    let pick = 0
    for (let i = 1; i < all.length; i++) {
      if (gap[i] * Math.sqrt(all[i].count) > gap[pick] * Math.sqrt(all[pick].count)) pick = i
    }
    if (!gap[pick]) break
    palette.push(all[pick].at)
    all.forEach(({ at }, i) => (gap[i] = Math.min(gap[i], distance(at, all[pick].at))))
  }
  for (let round = 0; round < 8; round++) {
    const sums = palette.map(() => [0, 0, 0, 0])
    for (const { at, count } of all) {
      const sum = sums[nearest(at, palette)]
      for (let k = 0; k < 3; k++) sum[k] += at[k] * count
      sum[3] += count
    }
    sums.forEach(([r, g, b, n], i) => {
      if (n && i >= fixed.length) palette[i] = [r, g, b].map((v) => Math.round(v / n))
    })
  }
  return palette
}

function chunk(type, body) {
  const out = Buffer.alloc(body.length + 12)
  out.writeUInt32BE(body.length, 0)
  out.write(type, 4, 'latin1')
  body.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length)
  return out
}

/** Rewrite a screenshot as an indexed PNG of at most `colours` colours. */
function quantise(png, colours) {
  const { width, height, pixels } = decode(png)
  const counts = new Map()
  for (const colour of pixels) counts.set(colour, (counts.get(colour) ?? 0) + 1)
  const palette = choosePalette(counts, colours)
  const index = new Map([...counts.keys()].map((colour) => [colour, nearest(rgb(colour), palette)]))
  const rows = Buffer.alloc((width + 1) * height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) rows[y * (width + 1) + 1 + x] = index.get(pixels[y * width + x])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header.set([8, 3], 8) // 8 bits per pixel, palette
  return Buffer.concat([
    png.subarray(0, 8),
    chunk('IHDR', header),
    chunk('PLTE', Buffer.from(palette.flat())),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const browser = await launch()
try {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 })
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : names) {
    await page.goto(new URL(`creatives/ad.html?ad=${name}`, root).href, { waitUntil: 'load' })
    const fontLoaded = await page.evaluate(async () => {
      const faces = await document.fonts.load("700 100px 'Source Sans 3 Variable'")
      await document.fonts.ready
      return faces.length > 0
    })
    if (!fontLoaded) throw new Error('Source Sans 3 did not load. Run `npm install` first.')
    const path = fileURLToPath(new URL(`public/creative-assets/${name}.png`, root))
    const shot = await page.screenshot()
    // Detailed coastlines compress less well, so a PNG over 60 kB gets a smaller palette.
    let png = quantise(shot, 48)
    for (const colours of [24, 16]) if (png.length > 60_000) png = quantise(shot, colours)
    await writeFile(path, png)
    console.log(`Wrote ${path} (${Math.round(png.length / 1000)} kB)`)
  }
} finally {
  await browser.close()
}
