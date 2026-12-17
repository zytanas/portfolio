/* Layout audit of the built site, at several widths, with motion on and with
   prefers-reduced-motion: reduce.

   It scrolls the homepage top to bottom and fails on:
   - horizontal overflow (the page is wider than the viewport) at any point;
   - a hero card that falls outside the screen;
   - in the pinned Work sequence, a project whose panel or thumbnail does not
     fit between the progress rail and the counter, so its text would be cut.

   Usage, after a build (npx vite-ssg build):
     node scripts/audit-layout.mjs                       1440, 1024, 768, 390 wide
     node scripts/audit-layout.mjs 1280x720 360x640
     SHOTS=some/dir node scripts/audit-layout.mjs        also save screenshots
     CHROME_PATH=/path/to/chrome node scripts/audit-layout.mjs

   Needs a local Chrome or Edge (playwright-core ships no browser).
   Exits non-zero on any failure. */

import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const DEFAULT = ['1440x900', '1024x768', '768x1024', '390x844']
const sizes = (process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT).map((s) => {
  const [width, height] = s.split('x').map(Number)
  return { width, height }
})
const SHOTS = process.env.SHOTS
if (SHOTS) mkdirSync(SHOTS, { recursive: true })

const root = fileURLToPath(new URL('..', import.meta.url))

async function launch() {
  const tries = [
    process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH },
    { channel: 'chrome' },
    { channel: 'msedge' },
  ].filter(Boolean)
  for (const opts of tries) {
    try {
      return await chromium.launch({ headless: true, ...opts })
    } catch {
      /* try the next one */
    }
  }
  throw new Error('No Chrome or Edge found. Set CHROME_PATH.')
}

const server = await preview({ root, logLevel: 'silent', preview: { port: 4179 } })
const url = server.resolvedUrls.local[0]
const browser = await launch()
let failures = 0
const fail = (msg) => {
  console.error(`  FAIL  ${msg}`)
  failures++
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

for (const reduced of [false, true]) {
  for (const { width, height } of sizes) {
    const label = `${width}x${height}${reduced ? ' reduced-motion' : ''}`
    console.log(`\n${label}`)
    const before = failures
    const touch = width <= 768
    const ctx = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(url, { waitUntil: 'networkidle' })
    await wait(2600) // the hero's entrance

    const scenes = await page.evaluate(() => document.documentElement.classList.contains('scenes'))
    if (scenes === reduced) fail(`scroll scenes are ${scenes ? 'on' : 'off'}`)

    const shot = async (name) => {
      if (SHOTS)
        await page.screenshot({
          path: join(SHOTS, `${width}x${height}${reduced ? '-rm' : ''}-${name}.png`),
        })
    }
    const scrollTo = async (y) => {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y)
      await wait(450)
    }

    // hero cards on screen
    await shot('01-hero')
    const offCards = await page.evaluate(() =>
      [...document.querySelectorAll('.card')]
        .map((c) => ({ r: c.getBoundingClientRect(), n: c.textContent.trim().slice(0, 20) }))
        .filter(
          ({ r }) => r.left < -4 || r.right > innerWidth + 4 || r.top < 0 || r.bottom > innerHeight,
        )
        .map(({ n }) => n),
    )
    if (offCards.length) fail(`hero cards off screen: ${offCards.join(', ')}`)

    // whole page: horizontal overflow, in steps
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < total; y += Math.round(height * 0.6)) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y)
      await wait(40)
      const sw = await page.evaluate(() => document.documentElement.scrollWidth)
      if (sw > width) {
        fail(`page is ${sw}px wide at scroll ${y}`)
        break
      }
    }

    // section shots
    const top = (sel) =>
      page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY, sel)
    if (!reduced) {
      const hero = await top('#top')
      await scrollTo(hero + height * 0.35)
      await shot('02-hero-exit')
    }
    await scrollTo(await top('#about'))
    await shot('03-about')
    await scrollTo((await top('#experience')) - 80)
    await shot('04-experience')

    // Work: every project, at its "fully revealed" point
    const n = await page.evaluate(() => document.querySelectorAll('.item').length)
    for (let i = 0; i < n; i++) {
      if (reduced) {
        await scrollTo((await top(`.item:nth-child(${i + 1})`)) - 70)
      } else {
        await page.evaluate((i) => {
          const t = document.querySelector('.track')
          const y = t.getBoundingClientRect().top + scrollY
          window.scrollTo({
            top: y + ((i + 0.5) / 10) * (t.offsetHeight - innerHeight),
            behavior: 'instant',
          })
        }, i)
        await wait(500)
        const fit = await page.evaluate((i) => {
          const item = document.querySelectorAll('.item')[i]
          const rail = document.querySelector('.rail').getBoundingClientRect()
          const count = document.querySelector('.count').getBoundingClientRect()
          const p = item.querySelector('.panel').getBoundingClientRect()
          const f = item.querySelector('.frame').getBoundingClientRect()
          const act = item.hasAttribute('data-act')
          const lo = Math.min(p.top, f.top)
          const hi = Math.max(p.bottom, f.bottom)
          return {
            act,
            name: item.querySelector('.title').textContent,
            ok:
              lo >= rail.bottom - 2 && hi <= count.top + 6 && p.right <= innerWidth && p.left >= 0,
            lo: Math.round(lo),
            hi: Math.round(hi),
            railBottom: Math.round(rail.bottom),
            countTop: Math.round(count.top),
          }
        }, i)
        if (!fit.act) fail(`project ${i + 1} is not the active one at its own scroll point`)
        if (!fit.ok)
          fail(
            `${fit.name}: content spans ${fit.lo}–${fit.hi}px, room is ${fit.railBottom}–${fit.countTop}px`,
          )
      }
      if (i === 0 || i === 2 || i === 4 || i === n - 1)
        await shot(`05-work-${String(i + 1).padStart(2, '0')}`)
    }

    await scrollTo(await top('#recs'))
    await shot('06-recs')
    await scrollTo((await top('#recs')) + height * 1.6)
    await shot('07-recs-stacked')
    await scrollTo(await top('#contact'))
    await shot('08-contact')
    await scrollTo(total)
    await shot('09-end')

    if (errors.length) fail(`console errors: ${[...new Set(errors)].join(' | ')}`)
    if (failures === before) console.log('  ok')
    await ctx.close()
  }
}

// The case study, at each width
console.log('\n/work/vibeteams')
{
  const before = failures
  for (const { width, height } of sizes) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(`${url}work/vibeteams`, { waitUntil: 'networkidle' })
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${width}x${height}-case.png`) })

    // Overflow at every step, since the image reveals move as they scroll in.
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < total; y += Math.round(height * 0.6)) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y)
      await wait(40)
      const sw = await page.evaluate(() => document.documentElement.scrollWidth)
      if (sw > width) {
        fail(`case study is ${sw}px wide at ${width}, scroll ${y}`)
        break
      }
    }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${width}x${height}-case-full.png`), fullPage: true })

    // Lightbox: opens from the lead image, steps with the arrow keys, closes on
    // Esc and on the backdrop, and hands focus back to the image that opened it.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const opener = page.locator('.lead button.open')
    await opener.click()
    await wait(400)
    const lb = () =>
      page.evaluate(() => {
        const d = document.querySelector('dialog.lb')
        return { open: d.open, src: d.querySelector('img')?.getAttribute('src') || '' }
      })
    let s = await lb()
    if (!s.open || !s.src.includes('vibeteams-teamchat')) fail(`lightbox did not open on the room shot at ${width}`)
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${width}x${height}-case-lightbox.png`) })
    await page.keyboard.press('ArrowRight')
    await wait(200)
    s = await lb()
    if (!s.src.includes('vibeteams-team-creator')) fail(`ArrowRight did not move to the team creator at ${width}`)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await wait(200)
    s = await lb()
    if (!s.src.includes('vibeteams-dashboard')) fail(`ArrowLeft did not wrap to the dashboard at ${width}`)
    await page.keyboard.press('Escape')
    await wait(200)
    s = await lb()
    if (s.open) fail(`Esc did not close the lightbox at ${width}`)
    const back = await page.evaluate(() => document.activeElement?.closest('.lead') !== null)
    if (!back) fail(`focus did not return to the lead image at ${width}`)
    await opener.click()
    await wait(300)
    await page.mouse.click(4, Math.round(height / 3))
    await wait(200)
    if ((await lb()).open) fail(`a backdrop click did not close the lightbox at ${width}`)

    if (errors.length) fail(`case study console errors at ${width}: ${[...new Set(errors)].join(' | ')}`)
    await ctx.close()
  }
  if (failures === before) console.log('  ok')
}

await browser.close()
server.httpServer.close()
if (failures) {
  console.error(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nLayout audit passed.')
