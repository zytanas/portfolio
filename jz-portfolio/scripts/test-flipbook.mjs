/* Stress test for the flip book's navigation (components/paper/FlipBook.vue,
   composables/useFlipBook.js). It drives the built site in a real browser and
   checks, after every action, that the book is in one consistent state and can
   still turn the page.

   The bug this guards against: after a jump from the section bar, the book
   could get stuck. The wheel, keys and swipes stopped turning pages, and
   sometimes the page would not scroll at all.

   Usage (after `npm run build`):
     node scripts/test-flipbook.mjs            50 randomised runs
     node scripts/test-flipbook.mjs 10         10 runs
     RUNS=200 WORKERS=6 node scripts/test-flipbook.mjs

   It needs a Chromium-based browser. It uses the installed Chrome, then Edge,
   then whatever playwright-core can find (set CHROME_PATH to pick one).
   Exits non-zero on any stuck state or console error. */

import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { fileURLToPath } from 'node:url'

const RUNS = Number(process.argv[2] || process.env.RUNS || 50)
const WORKERS = Number(process.env.WORKERS || 4)
const ACTIONS_PER_RUN = Number(process.env.ACTIONS || 8)
const VIEWPORT = { width: 1440, height: 900 }
// Longest a turn plus its landing may take before the book counts as stuck.
const SETTLE_MS = 2500

const root = fileURLToPath(new URL('..', import.meta.url))

/* ---------- harness ---------- */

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

/* A seeded PRNG, so a failing run can be replayed: the seed is printed with
   every failure. */
function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Everything the checks need, read in one go inside the page. */
function readState() {
  const sheets = [...document.querySelectorAll('.book > .sheet')]
  const cur = sheets.findIndex((s) => s.classList.contains('is-current'))
  const links = [...document.querySelectorAll('.sb-row a')]
  const hit = document.elementFromPoint(innerWidth / 2, innerHeight / 2)
  const sc = sheets[cur]?.querySelector('.scroll')
  return {
    book: document.documentElement.classList.contains('is-book'),
    n: sheets.length,
    cur,
    currents: sheets.filter((s) => s.classList.contains('is-current')).length,
    turning: sheets.filter((s) => s.classList.contains('turning')).length,
    badFlip: sheets
      .map((s, k) => {
        const flipped = s.classList.contains('flipped')
        const gone = s.classList.contains('gone')
        const want = k < cur
        return flipped !== want || gone !== want ? k : -1
      })
      .filter((k) => k > -1),
    badInert: sheets.map((s, k) => (s.inert !== (k !== cur) ? k : -1)).filter((k) => k > -1),
    landed: sheets.map((s, k) => (s.classList.contains('landed') ? k : -1)).filter((k) => k > -1),
    hash: location.hash,
    id: sheets[cur]?.id,
    barCurrent: links.findIndex((a) => a.getAttribute('aria-current') === 'page'),
    hitSheet: sheets.indexOf(hit?.closest('.sheet')),
    scrollTop: sc?.scrollTop ?? 0,
    scrollMax: sc ? sc.scrollHeight - sc.clientHeight : 0,
  }
}

function problems(s) {
  const out = []
  if (!s.book) out.push('not in book mode')
  if (s.currents !== 1) out.push(`${s.currents} sheets marked current`)
  if (s.turning) out.push(`${s.turning} sheet(s) left mid-turn`)
  if (s.badFlip.length) out.push(`flip state wrong on sheet(s) ${s.badFlip}`)
  if (s.badInert.length) out.push(`inert wrong on sheet(s) ${s.badInert}`)
  if (s.landed.length !== 1 || s.landed[0] !== s.cur) out.push(`landed on ${s.landed}`)
  // A fresh load on the first page has no hash yet; that is fine.
  if (s.hash !== `#${s.id}` && !(s.hash === '' && s.cur === 0)) out.push(`hash ${s.hash} but current is #${s.id}`)
  if (s.barCurrent !== s.cur) out.push(`bar underlines ${s.barCurrent}, book is on ${s.cur}`)
  if (s.hitSheet !== s.cur) out.push(`pointer hits sheet ${s.hitSheet}, current is ${s.cur}`)
  return out
}

class Stuck extends Error {}

/* Wait for the book to come to rest in a consistent state. */
async function settle(page, why) {
  const deadline = Date.now() + SETTLE_MS
  let s
  for (;;) {
    s = await page.evaluate(readState)
    const p = problems(s)
    if (!p.length) return s
    if (Date.now() > deadline) throw new Stuck(`after ${why}: ${p.join('; ')}`)
    await page.waitForTimeout(50)
  }
}

const center = () => [VIEWPORT.width / 2, VIEWPORT.height / 2]

/* Wheel in one direction until the page turns. Scrolls through a tall page
   first, the way a reader would, and pauses once the scroll stops moving (a
   page turns only for a fresh gesture after the scroll has rested at its
   edge). Stuck if neither the scroll position nor the page changes for two
   and a half seconds of wheeling. */
async function wheelUntilTurn(page, dir) {
  const start = await page.evaluate(readState)
  const want = start.cur + dir
  if (want < 0 || want >= start.n) return start
  await page.mouse.move(...center())
  let last = start
  let lastMove = Date.now()
  for (let i = 0; i < 400; i++) {
    await page.mouse.wheel(0, dir * 240)
    await page.waitForTimeout(40)
    const s = await page.evaluate(readState)
    if (s.cur === want) return settle(page, `wheel ${dir > 0 ? 'down' : 'up'}`)
    if (s.cur !== start.cur) throw new Stuck(`wheel ${dir} jumped from ${start.cur} to ${s.cur}`)
    if (s.scrollTop !== last.scrollTop) lastMove = Date.now()
    else if (Date.now() - lastMove < 2500) await page.waitForTimeout(260)
    else
      throw new Stuck(
        `wheel ${dir > 0 ? 'down' : 'up'} on page ${start.cur} does nothing ` +
          `(scrollTop ${s.scrollTop}/${s.scrollMax})`,
      )
    last = s
  }
  throw new Stuck(`wheel ${dir} never turned page ${start.cur}`)
}

const clickSection = (page, k) => page.locator('.sb-row a').nth(k).click()

/* ---------- actions ---------- */

const ACTIONS = {
  async far(page, r, n) {
    // a section four or more pages away, then wheel both ways
    const { cur } = await page.evaluate(readState)
    const options = [...Array(n).keys()].filter((k) => Math.abs(k - cur) >= 4)
    if (!options.length) return
    const k = options[Math.floor(r() * options.length)]
    await clickSection(page, k)
    await settle(page, `click section ${k}`)
    await wheelUntilTurn(page, k === n - 1 ? -1 : 1)
    await wheelUntilTurn(page, -1)
  },
  async double(page, r, n) {
    const a = Math.floor(r() * n)
    const b = Math.floor(r() * n)
    await clickSection(page, a)
    await page.waitForTimeout(Math.floor(r() * 250))
    await clickSection(page, b)
    const s = await settle(page, `clicks on ${a} then ${b}`)
    if (s.cur !== b) throw new Stuck(`clicked ${a} then ${b}, landed on ${s.cur}`)
  },
  async wheelMidTurn(page, r, n) {
    const k = Math.floor(r() * n)
    await clickSection(page, k)
    await page.waitForTimeout(80 + Math.floor(r() * 400))
    await page.mouse.move(...center())
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, (r() < 0.5 ? -1 : 1) * 300)
      await page.waitForTimeout(30)
    }
    await settle(page, `wheel during turn to ${k}`)
  },
  async clickCurrent(page) {
    const { cur } = await page.evaluate(readState)
    await clickSection(page, cur)
    const s = await settle(page, 'click current section')
    if (s.cur !== cur) throw new Stuck(`clicking the current section moved to ${s.cur}`)
  },
  async lastToFirst(page, r, n) {
    await clickSection(page, n - 1)
    await settle(page, 'jump to last page')
    await clickSection(page, 0)
    const s = await settle(page, 'jump back to first page')
    if (s.cur !== 0) throw new Stuck(`jumped to first, landed on ${s.cur}`)
  },
  async keys(page, r) {
    const key = ['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Home', 'End'][
      Math.floor(r() * 6)
    ]
    await page.keyboard.press(key)
    await settle(page, `key ${key}`)
  },
  async wheel(page, r) {
    await wheelUntilTurn(page, r() < 0.5 ? -1 : 1)
  },
  async retarget(page, r, n) {
    // a click during a turn must retarget it
    const a = Math.floor(r() * n)
    let b = Math.floor(r() * n)
    if (b === a) b = (a + 1) % n
    await clickSection(page, a)
    await page.waitForTimeout(300)
    await clickSection(page, b)
    const s = await settle(page, `retarget ${a} → ${b}`)
    if (s.cur !== b) throw new Stuck(`retargeted ${a} → ${b}, landed on ${s.cur}`)
  },
}

/* ---------- runs ---------- */

async function openBook(browser, base, reduced) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  // the live-viewers socket is not under test, and offline it only logs noise
  await page.route(/supabase/, (route) => route.abort())
  await page.goto(base, { waitUntil: 'load' })
  await page.waitForFunction(() => document.documentElement.classList.contains('is-book'))
  // the intro overlay
  await page.waitForFunction(() => {
    const p = document.getElementById('jz-preloader')
    return !p || getComputedStyle(p).visibility === 'hidden' || p.offsetParent === null
  })
  await settle(page, 'load')
  return { context, page, errors }
}

const realErrors = (errors) =>
  errors.filter((e) => !/supabase|websocket|ERR_FAILED|net::/i.test(e))

async function scripted(browser, base, reduced) {
  const tag = reduced ? 'reduced motion' : 'full motion'
  const { context, page, errors } = await openBook(browser, base, reduced)
  const n = (await page.evaluate(readState)).n
  const r = rng(1)
  const steps = [
    ['section 4+ pages away, wheel down and up', () => ACTIONS.far(page, r, n)],
    ['two sections in quick succession', () => ACTIONS.double(page, r, n)],
    ['wheel during a turn', () => ACTIONS.wheelMidTurn(page, r, n)],
    ['click the current section', () => ACTIONS.clickCurrent(page)],
    ['last page back to first', () => ACTIONS.lastToFirst(page, r, n)],
    ['retarget a turn', () => ACTIONS.retarget(page, r, n)],
  ]
  let failed = 0
  for (const [name, fn] of steps) {
    try {
      await fn()
      await wheelUntilTurn(page, (await page.evaluate(readState)).cur === n - 1 ? -1 : 1)
      console.log(`  ok    ${tag}: ${name}`)
    } catch (e) {
      failed++
      console.log(`  FAIL  ${tag}: ${name} — ${e.message}`)
      await page.goto(page.url().split('#')[0])
      await settle(page, 'reload')
    }
  }
  const errs = realErrors(errors)
  if (errs.length) {
    failed++
    console.log(`  FAIL  ${tag}: console errors\n        ${errs.join('\n        ')}`)
  }
  await context.close()
  return failed
}

async function randomRun(browser, base, seed) {
  const reduced = seed % 2 === 1
  const r = rng(seed)
  const { context, page, errors } = await openBook(browser, base, reduced)
  const n = (await page.evaluate(readState)).n
  const names = Object.keys(ACTIONS)
  const done = []
  try {
    for (let i = 0; i < ACTIONS_PER_RUN; i++) {
      const name = names[Math.floor(r() * names.length)]
      done.push(name)
      await ACTIONS[name](page, r, n)
    }
    // whatever happened, the reader can still turn the page
    await wheelUntilTurn(page, (await page.evaluate(readState)).cur === n - 1 ? -1 : 1)
    const errs = realErrors(errors)
    if (errs.length) throw new Error(`console errors: ${errs.join(' | ')}`)
    return null
  } catch (e) {
    return `seed ${seed} (${reduced ? 'reduced' : 'full'} motion) after ${done.join(' → ')}: ${e.message}`
  } finally {
    await context.close()
  }
}

/* ---------- main ---------- */

const server = await preview({
  root,
  logLevel: 'silent',
  preview: { port: 0, strictPort: false, open: false },
})
const base = server.resolvedUrls.local[0]
const browser = await launch()
let failures = 0

try {
  console.log(`Flip book at ${base}\n\nScripted scenarios`)
  failures += await scripted(browser, base, false)
  failures += await scripted(browser, base, true)

  console.log(`\n${RUNS} randomised runs, ${WORKERS} at a time`)
  const seeds = Array.from({ length: RUNS }, (_, i) => 1000 + i)
  let next = 0
  let passed = 0
  const worker = async () => {
    while (next < seeds.length) {
      const seed = seeds[next++]
      const err = await randomRun(browser, base, seed)
      if (err) {
        failures++
        console.log(`  FAIL  ${err}`)
      } else passed++
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))
  console.log(`  ${passed}/${RUNS} runs passed`)
} finally {
  await browser.close()
  await new Promise((res) => server.httpServer.close(res))
}

if (failures) {
  console.error(`\n${failures} failure(s).`)
  process.exit(1)
}
console.log('\nThe book never got stuck.')
