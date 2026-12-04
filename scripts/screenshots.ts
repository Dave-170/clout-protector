// Takes the README screenshots and demo GIF from the production build, using demo data only.
// Run with: npm run screenshots   (builds first, then serves dist on port 4174)
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium, type Page } from '@playwright/test'
import gifenc from 'gifenc'
import { PNG } from 'pngjs'

const { GIFEncoder, quantize, applyPalette } = gifenc
const PORT = 4174
const BASE = `http://localhost:${PORT}`
const path = (p: string) => new URL(`../${p}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')

// Start Vite directly (no shell), so killing it at the end really stops the server.
const server = spawn(
  process.execPath,
  [path('node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
)
for (let i = 0; ; i++) {
  try {
    if ((await fetch(BASE)).ok) break
  } catch {
    if (i > 60) throw new Error('Preview server did not start')
  }
  await new Promise((r) => setTimeout(r, 500))
}

const browser = await chromium.launch()
await mkdir(path('docs/screenshots'), { recursive: true })

async function startDemo(page: Page) {
  await page.goto(`${BASE}/app/`)
  await page.getByRole('button', { name: 'Try it with demo data' }).click()
  await page.getByTestId('leak-heading').waitFor()
  await page.getByRole('button', { name: 'Dismiss' }).click()
  await settled(page)
}

/** Waits until the entrance animations have finished, so stills don't catch anything mid-fade. */
async function settled(page: Page) {
  await page.waitForFunction(
    () =>
      document.getAnimations().every((a) => a.playState !== 'running') &&
      !document.querySelector('[data-counting]'),
  )
  await page.waitForTimeout(100)
}

// Still screenshots.
const desktop = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 })
await startDemo(desktop)
await desktop.screenshot({ path: path('docs/screenshots/app-desktop.png') })
await desktop.goto(BASE)
await desktop.waitForTimeout(800)
await desktop.screenshot({ path: path('docs/screenshots/landing-desktop.png') })

const phone = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
await startDemo(phone)
await phone.screenshot({ path: path('docs/screenshots/app-phone.png') })

// Demo GIF: a short walk through the app with demo data.
const WIDTH = 800
const HEIGHT = 520
const gifPage = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 })
const gif = GIFEncoder()
async function frame(holdMs: number) {
  const png = PNG.sync.read(await gifPage.screenshot())
  const rgba = new Uint8Array(png.data)
  const palette = quantize(rgba, 256)
  gif.writeFrame(applyPalette(rgba, palette), WIDTH, HEIGHT, { palette, delay: holdMs })
}
async function frames(count: number, everyMs: number) {
  for (let i = 0; i < count; i++) {
    await gifPage.waitForTimeout(everyMs)
    await frame(everyMs)
  }
}

await gifPage.goto(`${BASE}/app/`)
await gifPage.waitForTimeout(600)
await frame(1600)
await gifPage.getByRole('button', { name: 'Try it with demo data' }).click()
await frames(8, 120)
await settled(gifPage)
await frame(1800)
await gifPage.getByRole('button', { name: 'Dismiss' }).click()
await gifPage.mouse.wheel(0, 260)
await frames(3, 120)
await frame(1400)
const firstKeep = gifPage.getByRole('button', { name: /^Keep @/ }).first()
await firstKeep.hover()
await frame(700)
await firstKeep.click()
await frames(2, 120)
await frame(1200)
await gifPage.mouse.wheel(0, -400)
await gifPage.getByRole('button', { name: 'Review one by one' }).click()
await frames(3, 120)
await frame(1600)
for (let i = 0; i < 3; i++) {
  await gifPage.keyboard.press('d')
  await frames(3, 110)
  await frame(1100)
}
await gifPage.keyboard.press('Escape')
await gifPage.getByRole('tab', { name: 'Changes' }).click()
await frames(2, 120)
await frame(2400)

gif.finish()
await writeFile(path('docs/demo.gif'), gif.bytes())

await browser.close()
server.kill()
console.log('Wrote docs/screenshots/*.png and docs/demo.gif')
process.exit(0)
