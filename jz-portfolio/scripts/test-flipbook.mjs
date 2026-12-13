/* Stress test for the flip book's navigation (components/paper/FlipBook.vue,
   composables/useFlipBook.js), and for the phone edition's swipe book
   (composables/useSwipeBook.js). It drives the built site in a real browser
   and checks, after every action, that the book is in one consistent state
   and can still turn the page.

   The bug this guards against: after a jump from the section bar, the book
   could get stuck. The wheel, keys and swipes stopped turning pages, and
   sometimes the page would not scroll at all.

   The phone edition is driven as an iPhone 13 and a Pixel 7 (their
   viewport, touch and user agent, in Chromium): every run swipes through
   every sheet and back with real touch events, opens every section from
   the Sections menu, cold-loads every sheet's hash, and turns the phone on
   its side and back, checking the hash, the bar's section, the dots and
   the page counter after each step.

   Usage (after `npm run build`):
     node scripts/test-flipbook.mjs            50 desktop runs, 50 phone runs
     node scripts/test-flipbook.mjs 10         10 of each
     RUNS=200 WORKERS=6 node scripts/test-flipbook.mjs
     ONLY=phone node scripts/test-flipbook.mjs  (or ONLY=desktop)

   It needs a Chromium-based browser. It uses the installed Chrome, then Edge,
   then whatever playwright-core can find (set CHROME_PATH to pick one).
   Exits non-zero on any stuck state or console error. */

import { chromium, devices } from 'playwright-core'
import { preview } from 'vite'
import { fileURLToPath } from 'node:url'

const RUNS = Number(process.argv[2] || process.env.RUNS || 50)
const WORKERS = Number(process.env.WORKERS || 4)
const ACTIONS_PER_RUN = Number(process.env.ACTIONS || 8)
const ONLY = process.env.ONLY || ''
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
  if (s.hash !== `#${s.id}` && !(s.hash === '' && s.cur === 0))
    out.push(`hash ${s.hash} but current is #${s.id}`)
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

/* The intro overlay is gone once Preloader unmounts it. */
const overlayGone = (page) =>
  page.waitForFunction(() => !document.getElementById('jz-preloader'), null, { timeout: 15000 })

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
  await overlayGone(page)
  await settle(page, 'load')
  return { context, page, errors }
}

const realErrors = (errors) => errors.filter((e) => !/supabase|websocket|ERR_FAILED|net::/i.test(e))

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

/* ---------- the phone edition ---------- */

const PHONES = ['iPhone 13', 'Pixel 7']

/* Everything the phone checks need, read in one go inside the page. */
function readPhone() {
  const book = document.querySelector('.book')
  const sheets = [...document.querySelectorAll('.book > .sheet')]
  const cur = sheets.findIndex((s) => s.classList.contains('is-current'))
  const sheet = sheets[cur]
  const folio = sheet?.querySelectorAll('.folio > span') || []
  const r = book.getBoundingClientRect()
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return {
    swipe: document.documentElement.classList.contains('is-swipe'),
    n: sheets.length,
    ids: sheets.map((s) => s.id),
    cur,
    currents: sheets.filter((s) => s.classList.contains('is-current')).length,
    id: sheet?.id,
    hash: location.hash,
    label: folio[0]?.textContent.trim(),
    counter: folio[1]?.textContent.trim().replace(/\s+/g, ' '),
    now: document.querySelector('.sb-now')?.textContent.trim(),
    menu: document.querySelector('#sb-index a[aria-current="page"]')?.textContent.trim(),
    dot: [...document.querySelectorAll('.sb-dot')].findIndex(
      (d) => d.getAttribute('aria-current') === 'page',
    ),
    // where the book rests: px below the sheet's top, and px outside the
    // range in which the sheet fills the screen (0 when it does)
    top: sheet ? Math.round(book.scrollTop - sheet.offsetTop) : 999,
    outside: sheet
      ? Math.max(
          0,
          sheet.offsetTop - book.scrollTop,
          book.scrollTop - (sheet.offsetTop + sheet.offsetHeight - book.clientHeight),
        )
      : 999,
    y: book.scrollTop,
    hitSheet: sheets.indexOf(hit?.closest('.sheet')),
    fading: book.classList.contains('is-fading'),
  }
}

function phoneProblems(s, { freshFront = false, atTop = false } = {}) {
  const out = []
  if (!s.swipe) out.push('not in swipe mode')
  if (s.currents !== 1) out.push(`${s.currents} sheets marked current`)
  if (s.outside > 1) out.push(`resting ${s.outside}px outside sheet ${s.cur}`)
  if (atTop && Math.abs(s.top) > 1) out.push(`sheet ${s.cur} opened ${s.top}px below its top`)
  if (s.fading) out.push('still fading')
  if (s.hash !== `#${s.id}` && !(freshFront && s.hash === '' && s.cur === 0))
    out.push(`hash ${s.hash} but current is #${s.id}`)
  if (s.now !== s.label) out.push(`bar names "${s.now}", sheet is "${s.label}"`)
  if (s.menu !== s.label) out.push(`menu marks "${s.menu}", sheet is "${s.label}"`)
  if (s.dot !== s.cur) out.push(`dot ${s.dot} lit, sheet is ${s.cur}`)
  if (s.counter !== `Page ${s.cur + 1} of ${s.n}`)
    out.push(`counter "${s.counter}" on sheet ${s.cur} of ${s.n}`)
  if (s.hitSheet !== s.cur) out.push(`a tap lands on sheet ${s.hitSheet}, current is ${s.cur}`)
  return out
}

/* Wait for the phone book to rest, consistently, on sheet `want`. */
async function phoneSettle(page, why, want, opts) {
  const deadline = Date.now() + SETTLE_MS
  for (;;) {
    const s = await page.evaluate(readPhone)
    const p = phoneProblems(s, opts)
    if (want !== undefined && s.cur !== want) p.push(`on sheet ${s.cur}, wanted ${want}`)
    if (!p.length) return s
    if (Date.now() > deadline) throw new Stuck(`after ${why}: ${p.join('; ')}`)
    await page.waitForTimeout(50)
  }
}

/* A real one-finger swipe up (dir 1) or down (dir -1), through the DevTools
   protocol: the browser scrolls and snaps it exactly as it would a thumb. */
async function swipe(page, cdp, dir) {
  const { width, height } = page.viewportSize()
  const x = Math.round(width * 0.5)
  const from = dir > 0 ? height * 0.8 : height * 0.3
  const dy = -dir * height * 0.45
  const steps = 10
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] })
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + i, y: from + (dy * i) / steps }],
    })
    await page.waitForTimeout(16)
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

/* Wait until the book has stopped moving and reads consistently. */
async function phoneRest(page, why) {
  const deadline = Date.now() + SETTLE_MS
  let last = null
  let still = 0
  for (;;) {
    const s = await page.evaluate(readPhone)
    const p = phoneProblems(s, { freshFront: true })
    still = last && Math.abs(s.y - last.y) < 0.5 ? still + 1 : 0
    last = s
    if (!p.length && still >= 3) return s
    if (Date.now() > deadline) throw new Stuck(`after ${why}: ${p.join('; ') || 'still moving'}`)
    await page.waitForTimeout(50)
  }
}

/* Swipe in one direction until sheet `want` is current. A swipe may only
   read on inside the page; it must never skip a page or rest between two. */
async function swipeTo(page, cdp, dir, want) {
  let s = await page.evaluate(readPhone)
  const from = s.cur
  for (let i = 0; i < 24; i++) {
    await swipe(page, cdp, dir)
    s = await phoneRest(page, `swipe toward ${want}`)
    if (s.cur !== from && s.cur !== want)
      throw new Stuck(`swiping from ${from} toward ${want} landed on ${s.cur}`)
    if (s.cur === want) return s
  }
  throw new Stuck(`24 swipes from ${from} never reached ${want}`)
}

async function openPhone(browser, base, device, reduced, hash = '') {
  const context = await browser.newContext({
    ...devices[device],
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.route(/supabase/, (route) => route.abort())
  // the first-visit hint is not under test here
  // (about:blank, between cold loads, has no storage)
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('jz:swipe-hint', '1')
    } catch {
      /* about:blank */
    }
  })
  await page.goto(base + hash, { waitUntil: 'load' })
  await page.waitForFunction(() => document.documentElement.classList.contains('is-swipe'))
  await overlayGone(page)
  const cdp = await context.newCDPSession(page)
  return { context, page, cdp, errors }
}

/* One full pass of the phone scenario. Throws Stuck on the first problem. */
async function phoneScenario(browser, base, device, reduced, r) {
  const { context, page, cdp, errors } = await openPhone(browser, base, device, reduced)
  try {
    let s = await phoneSettle(page, 'load', 0, { freshFront: true })
    const { n, ids } = s

    // every sheet by swiping, and back again
    for (let k = 1; k < n; k++) {
      s = await swipeTo(page, cdp, 1, k)
      // a page reached by swiping up opens at its top
      if (Math.abs(s.top) > 1) throw new Stuck(`swiped to ${k}, ${s.top}px below its top`)
    }
    for (let i = 0; i < 6; i++) await swipe(page, cdp, 1) // on past the end
    await phoneSettle(page, 'swipe past the last sheet', n - 1)
    for (let k = n - 2; k >= 0; k--) await swipeTo(page, cdp, -1, k)

    // every section from the Sections menu, in a shuffled order
    const sections = await page.$$eval('#sb-index a', (as) => as.map((a) => a.getAttribute('href')))
    const order = sections.map((h, i) => [r(), h, i]).sort((a, b) => a[0] - b[0])
    for (const [, href] of order) {
      await page.click('.sb-sections')
      await page.waitForFunction(() => document.querySelector('.section-bar.is-open'))
      await page.click(`#sb-index a[href="${href}"]`)
      s = await phoneSettle(page, `menu → ${href}`, ids.indexOf(href.slice(1)), { atTop: true })
      if (await page.$('.section-bar.is-open')) throw new Stuck(`menu still open after ${href}`)
    }

    // turned on its side and back, the reader stays on the same sheet
    const k = Math.floor(r() * n)
    await page.tap(`.sb-dot >> nth=${k}`)
    await phoneSettle(page, `dot ${k}`, k, { atTop: true })
    const upright = page.viewportSize()
    await page.setViewportSize({ width: upright.height, height: upright.width })
    await phoneSettle(page, 'turn to landscape', k)
    const side = k === n - 1 ? k - 1 : k + 1
    await swipeTo(page, cdp, side > k ? 1 : -1, side)
    await page.setViewportSize(upright)
    await phoneSettle(page, 'turn back upright', side)

    // every sheet's hash, cold
    for (const [j, id] of ids.map((id, j) => [j, id]).sort(() => r() - 0.5)) {
      await page.goto('about:blank')
      await page.goto(`${base}#${id}`, { waitUntil: 'load' })
      await page.waitForFunction(() => document.documentElement.classList.contains('is-swipe'))
      await overlayGone(page)
      await phoneSettle(page, `cold load #${id}`, j, { atTop: true })
    }

    const errs = realErrors(errors)
    if (errs.length) throw new Error(`console errors: ${errs.join(' | ')}`)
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
  console.log(`Flip book at ${base}`)
  if (ONLY !== 'phone') failures += await desktop()
  if (ONLY !== 'desktop') failures += await phone()
} finally {
  await browser.close()
  await new Promise((res) => server.httpServer.close(res))
}

async function pool(seeds, run) {
  let next = 0
  let passed = 0
  let failed = 0
  const worker = async () => {
    while (next < seeds.length) {
      const seed = seeds[next++]
      const err = await run(seed)
      if (err) {
        failed++
        console.log(`  FAIL  ${err}`)
      } else passed++
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker))
  return { passed, failed }
}

async function phone() {
  console.log(`\nPhone edition: ${RUNS} runs, ${WORKERS} at a time`)
  const seeds = Array.from({ length: RUNS }, (_, i) => 5000 + i)
  const { passed, failed } = await pool(seeds, async (seed) => {
    const device = PHONES[seed % PHONES.length]
    const reduced = Math.floor(seed / PHONES.length) % 2 === 1
    try {
      await phoneScenario(browser, base, device, reduced, rng(seed))
      return null
    } catch (e) {
      return `seed ${seed} (${device}, ${reduced ? 'reduced' : 'full'} motion): ${e.message}`
    }
  })
  console.log(`  ${passed}/${RUNS} runs passed`)
  return failed
}

async function desktop() {
  let failures = 0
  console.log('\nScripted scenarios')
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
  return failures
}

if (failures) {
  console.error(`\n${failures} failure(s).`)
  process.exit(1)
}
console.log('\nThe book never got stuck, on a desktop or a phone.')
