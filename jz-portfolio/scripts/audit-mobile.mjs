/* Audits the phone edition (the swipe book, FlipBook's html.is-swipe mode)
   sheet by sheet, and can photograph every sheet.

   For each sheet it reports how many screens tall it is and fails on:
   - a sheet over two screens tall (except the Deep Dive and the front page),
     upright only;
   - anything wider than the sheet (horizontal overflow);
   - reading text under 16px;
   - a control smaller than 44px a side (links inside running text are
     exempt, as WCAG exempts them).

   Usage (after `npm run build`):
     node scripts/audit-mobile.mjs                    390×844, light
     node scripts/audit-mobile.mjs 360x780 430x932 844x390
     DARK=1 node scripts/audit-mobile.mjs
     SHOTS=out/dir node scripts/audit-mobile.mjs      also save screenshots,
                                                      one per screen of sheet
     ONLY=top,work SHOTS=… node scripts/audit-mobile.mjs

   Exits non-zero on any failure. */

import { chromium, devices } from 'playwright-core'
import { preview } from 'vite'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const sizes = (process.argv.slice(2).length ? process.argv.slice(2) : ['390x844']).map((s) => {
  const [width, height] = s.split('x').map(Number)
  return { width, height }
})
const DARK = Boolean(process.env.DARK)
const SHOTS = process.env.SHOTS || ''
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
// may run long: the Deep Dive, and the front page, which keeps its full
// portrait and featured blurbs on phones (Julia's call, round 5)
const LONG_READS = new Set(['vibeteams', 'top'])
// "About two screens": held strictly at the reference phone (390×844),
// with a little give on other sizes, where the same copy wraps differently.
const maxScreens = ({ width, height }) => (width === 390 && height === 844 ? 2.05 : 2.15)

const root = fileURLToPath(new URL('..', import.meta.url))

async function launch() {
  const tries = [
    process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH },
    { channel: 'chrome' },
    { channel: 'msedge' },
    {},
  ].filter(Boolean)
  let last
  for (const opts of tries) {
    try {
      return await chromium.launch({ headless: true, ...opts })
    } catch (e) {
      last = e
    }
  }
  throw last
}

/* Runs in the page: everything wrong with sheet k. */
function inspect(k) {
  const sheet = document.querySelectorAll('.book > .sheet')[k]
  const book = sheet.parentElement
  const box = sheet.getBoundingClientRect()
  const out = {
    id: sheet.id,
    screens: sheet.offsetHeight / innerHeight,
    overflow: [],
    small: [],
    taps: [],
  }
  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`
  const visible = (el) => {
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none') return false
    if (el.closest('.sr-only, [aria-hidden="true"], .hp')) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }

  if (book.scrollWidth > book.clientWidth + 1) out.overflow.push(`scroll width ${book.scrollWidth}`)
  for (const el of sheet.querySelectorAll('.page *')) {
    if (!visible(el)) continue
    const r = el.getBoundingClientRect()
    if (r.right > box.right + 1 || r.left < box.left - 1) {
      // inside something that clips it sideways, it cannot overflow the sheet
      let clipped = false
      for (let p = el.parentElement; p && p !== sheet; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX
        if (o !== 'visible') {
          const pr = p.getBoundingClientRect()
          if (pr.right <= box.right + 1 && pr.left >= box.left - 1) clipped = true
          break
        }
      }
      if (!clipped) out.overflow.push(`${name(el)} ${Math.round(r.left)}→${Math.round(r.right)}`)
    }
  }

  // Reading text: an element with a run of its own words (40+ characters).
  for (const el of sheet.querySelectorAll('.page *')) {
    if (!visible(el)) continue
    const own = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join('')
      .trim()
    if (own.length < 40) continue
    const cs = getComputedStyle(el)
    if (/mono/i.test(cs.fontFamily.split(',')[0])) continue // labels and furniture
    if (parseFloat(cs.fontSize) < 15.95) out.small.push(`${name(el)} ${cs.fontSize}`)
  }

  for (const el of sheet.querySelectorAll(
    'a[href], button, input:not([type=hidden]), textarea, select, summary',
  )) {
    if (!visible(el)) continue
    if (el.closest('p, li') && getComputedStyle(el).display === 'inline') {
      // a link in running text is exempt only when it sits in a sentence
      const host = el.closest('p, li')
      if (host.textContent.trim().length > el.textContent.trim().length + 10) continue
    }
    const r = el.getBoundingClientRect()
    if (r.height < 43.5 || r.width < 43.5)
      out.taps.push(`${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`)
  }
  return out
}

const server = await preview({
  root,
  logLevel: 'silent',
  preview: { port: 0, strictPort: false, open: false },
})
const base = server.resolvedUrls.local[0]
const browser = await launch()
let failures = 0

try {
  for (const viewport of sizes) {
    const tag = `${viewport.width}×${viewport.height}${DARK ? ' dark' : ''}`
    const context = await browser.newContext({
      ...devices['iPhone 13'],
      viewport,
      colorScheme: DARK ? 'dark' : 'light',
    })
    const page = await context.newPage()
    await page.route(/supabase/, (route) => route.abort())
    await page.goto(base, { waitUntil: 'load' })
    await page.waitForFunction(() => document.documentElement.classList.contains('is-swipe'))
    // the intro overlay is gone once Preloader unmounts it
    await page.waitForFunction(() => !document.getElementById('jz-preloader'), null, {
      timeout: 15000,
    })
    await page.evaluate(() => sessionStorage.setItem('jz:swipe-hint', '1'))
    await page.evaluate(() => document.querySelector('.swipe-hint')?.remove())
    const n = await page.evaluate(() => document.querySelectorAll('.book > .sheet').length)
    console.log(`\n${tag}: ${n} sheets`)

    for (let k = 0; k < n; k++) {
      await page.evaluate((k) => {
        const b = document.querySelector('.book')
        const s = b.children[k]
        b.scrollTo({ top: s.offsetTop, behavior: 'instant' })
      }, k)
      await page.waitForTimeout(250)
      const r = await page.evaluate(inspect, k)
      if (ONLY.length && !ONLY.includes(r.id)) continue
      // On its side a phone is 390px tall, so "two screens" is a portrait
      // measure; landscape is checked for everything else.
      const portrait = viewport.height > viewport.width
      const tall = portrait && r.screens > maxScreens(viewport) && !LONG_READS.has(r.id)
      const bad = [
        tall && `${r.screens.toFixed(2)} screens tall`,
        ...r.overflow.slice(0, 4).map((x) => `overflow: ${x}`),
        ...r.small.slice(0, 4).map((x) => `small text: ${x}`),
        ...r.taps.slice(0, 6).map((x) => `tap target: ${x}`),
      ].filter(Boolean)
      console.log(
        `  ${bad.length ? 'FAIL' : 'ok  '}  ${String(k + 1).padStart(2)} #${r.id.padEnd(18)} ${r.screens.toFixed(2)} screens`,
      )
      for (const b of bad) console.log(`          ${b}`)
      if (bad.length) failures++

      if (SHOTS) {
        mkdirSync(SHOTS, { recursive: true })
        const screens = Math.ceil(r.screens - 0.04)
        for (let i = 0; i < screens; i++) {
          await page.evaluate(
            ([k, i]) => {
              const b = document.querySelector('.book')
              const s = b.children[k]
              const end = s.offsetTop + s.offsetHeight - b.clientHeight
              b.scrollTo({ top: Math.min(end, s.offsetTop + i * b.clientHeight), behavior: 'instant' })
            },
            [k, i],
          )
          await page.waitForTimeout(120)
          const file = `${viewport.width}x${viewport.height}${DARK ? '-dark' : ''}-${String(k + 1).padStart(2, '0')}-${r.id}${screens > 1 ? `-${i + 1}` : ''}.png`
          await page.screenshot({ path: join(SHOTS, file) })
        }
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
  await new Promise((res) => server.httpServer.close(res))
}

if (failures) {
  console.error(`\n${failures} sheet(s) failed.`)
  process.exit(1)
}
console.log('\nEvery sheet passed.')
