// Renders the PNG icons: the full logo (public/logo.svg) for home screens and the PWA manifest,
// and a PNG copy of the bold tab icon (public/favicon.svg) for browsers without SVG tab icons.
// Run with: npm run icons
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const logo = await readFile(new URL('../public/logo.svg', import.meta.url), 'utf8')
const tab = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const out = (name: string) => new URL(`../public/${name}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1')

// Maskable icons get cropped to a circle or squircle, so the art sits inside the middle 80%.
const icons = [
  { name: 'favicon-32.png', size: 32, padding: 0, bleed: false, svg: tab },
  { name: 'icon-192.png', size: 192, padding: 0, bleed: false },
  { name: 'icon-512.png', size: 512, padding: 0, bleed: false },
  { name: 'icon-512-maskable.png', size: 512, padding: 0.12, bleed: true },
  { name: 'apple-touch-icon.png', size: 180, padding: 0.06, bleed: true },
]

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { name, size, padding, bleed, svg = logo } of icons) {
  const inset = Math.round(size * padding)
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<body style="margin:0;background:${bleed ? '#141816' : 'transparent'}">
      <div style="padding:${inset}px;width:${size - inset * 2}px;height:${size - inset * 2}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
    </body>`,
  )
  await page.screenshot({ path: out(name), omitBackground: !bleed })
  console.log(`wrote public/${name}`)
}
await browser.close()
