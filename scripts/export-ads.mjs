/**
 * Render the ad artboards in creatives/ to 1080 x 1350 PNGs in public/creative-assets/.
 * Run with `npm run creatives`. Playwright is optional: `npm install --no-save playwright`.
 */
import { fileURLToPath } from 'node:url'

const names = ['option-a-london-first', 'option-b-clearer-decisions']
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

const browser = await launch()
try {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 })
  for (const name of names) {
    await page.goto(new URL(`creatives/${name}.html`, root).href, { waitUntil: 'load' })
    const fontLoaded = await page.evaluate(async () => {
      const faces = await document.fonts.load("700 100px 'Cabin Variable'")
      await document.fonts.ready
      return faces.length > 0
    })
    if (!fontLoaded) throw new Error('Cabin did not load. Run `npm install` first.')
    const path = fileURLToPath(new URL(`public/creative-assets/${name}.png`, root))
    await page.screenshot({ path })
    console.log(`Wrote ${path}`)
  }
} finally {
  await browser.close()
}
