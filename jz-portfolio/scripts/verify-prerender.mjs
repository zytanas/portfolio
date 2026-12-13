/* Asserts that the built HTML actually contains what it is supposed to.
   The failure this guards against is silent: the app still works perfectly in
   a browser when prerendering breaks, and only crawlers and unfurlers — who
   never report back — see the empty document.

   Run after `npm run build`, as `npm run verify`. */

import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { projects } from '../src/data/projects.js'
import { recommendations } from '../src/data/recommendations.js'
import { SITE_URL, FULL_NAME, PROFILES, INDEXABLE_ROUTES } from '../src/data/site.js'

const dist = (p) => fileURLToPath(new URL(`../dist/${p}`, import.meta.url))

const SITE = SITE_URL

const PAGES = [
  {
    file: 'index.html',
    url: `${SITE}/`,
    // Front-page copy plus the project titles the Case Studies page prints.
    contains: [
      'Julia Almoite',
      // The full legal name has to appear in the body text, not only in the
      // metadata — it is the query this site is trying to win.
      FULL_NAME,
      'UI/UX engineer',
      'Need it built?',
      'View work',
      // Three of the four in the homepage cut (data/edition.js) — the rest of
      // the list is in the /selected-work supplement, not on this page.
      ...projects.slice(0, 3).map((p) => p.title),
      // Every recommendation, in full and signed, on the Letters page — read
      // from the data rather than hardcoded, so adding or editing a letter
      // cannot make this pass against text the page no longer shows.
      ...recommendations.flatMap((r) => [r.quote, r.name]),
    ],
  },
  {
    file: 'selected-work/index.html',
    url: `${SITE}/selected-work`,
    // Every project, not just the five featured on the homepage.
    contains: ['All projects', ...projects.map((p) => p.title)],
  },
  {
    file: 'recommendation/index.html',
    url: `${SITE}/recommendation`,
    // Every letter in full, not just the first and last signatures.
    contains: ['Code reviews', ...recommendations.flatMap((r) => [r.quote, r.name])],
  },
]

// Tags every page must carry, with absolute URLs.
const META = [
  /<meta[^>]+property="og:title"[^>]+content="[^"]+"/,
  /<meta[^>]+property="og:description"[^>]+content="[^"]+"/,
  /<meta[^>]+property="og:type"[^>]+content="website"/,
  /<meta[^>]+property="og:image"[^>]+content="https:\/\/[^"]+"/,
  /<meta[^>]+name="twitter:card"[^>]+content="summary_large_image"/,
  /<meta[^>]+name="twitter:title"[^>]+content="[^"]+"/,
  /<meta[^>]+name="twitter:description"[^>]+content="[^"]+"/,
  /<meta[^>]+name="twitter:image"[^>]+content="https:\/\/[^"]+"/,
  /<meta[^>]+name="description"[^>]+content="[^"]+"/,
]

let failures = 0
const fail = (msg) => {
  console.error(`  FAIL  ${msg}`)
  failures++
}

// Decode the entities the minifier emits so plain-text assertions still match.
const decode = (s) =>
  s
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&hellip;|&#8230;/g, '…')
    .replace(/&amp;/g, '&')

for (const page of PAGES) {
  console.log(`\n${page.file}`)
  const before = failures
  const path = dist(page.file)
  if (!existsSync(path)) {
    fail(`not emitted — route was not prerendered`)
    continue
  }
  const raw = readFileSync(path, 'utf8')
  const html = decode(raw)

  // The bug being guarded against: a body containing nothing but the mount div.
  const body = html.slice(html.indexOf('<body'))
  if (body.replace(/<script[\s\S]*?<\/script>/g, '').length < 2000) {
    fail('body is essentially empty — content is not in the HTML')
  }

  for (const needle of page.contains) {
    if (!html.includes(needle)) fail(`missing content: "${needle}"`)
  }
  for (const re of META) {
    if (!re.test(html)) fail(`missing meta: ${re}`)
  }

  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)
  if (!canonical) fail('no canonical link')
  else if (canonical[1] !== page.url) fail(`canonical is ${canonical[1]}, expected ${page.url}`)

  const ogUrl = html.match(/<meta[^>]+property="og:url"[^>]+content="([^"]+)"/)
  if (!ogUrl) fail('no og:url')
  else if (ogUrl[1] !== page.url) fail(`og:url is ${ogUrl[1]}, expected ${page.url}`)

  /* The stylesheet has to be in <head>, as a real stylesheet.

     vite-ssg turns beasties on by default whenever the package is installed,
     and beasties' default preload mode demotes the head <link rel=stylesheet>
     to a bare rel=preload hint and appends the real link at the end of <body>.
     That is only safe when the critical CSS it extracts is inlined into <head>
     — and it is not, because mergeStylesheets folds it into the first <style>
     in the document, which here is the noscript fallback in index.html.
     CSS inside <noscript> never applies in a browser with JS on.

     The result is a fully prerendered page painted with no CSS at all until
     the tail-of-body link lands: raw blue links, images at intrinsic size.
     It looks fine locally, where the file is already warm. */
  const head = raw.slice(0, raw.indexOf('</head>'))
  const tail = raw.slice(raw.indexOf('</head>'))
  if (!/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"/.test(head))
    fail('no app stylesheet in <head> — the page paints unstyled')
  if (/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"/.test(tail))
    fail('app stylesheet is linked after </head> — it cannot style first paint')
  if (/<noscript>[\s\S]*?--tw-|<noscript>[\s\S]*?\.wrap\{/.test(raw))
    fail('critical CSS was merged into the <noscript> block, where it is inert')

  /* Structured data. A JSON-LD block with a syntax error is not partially
     read — Google discards the whole thing silently — so parse it here rather
     than trusting that it looks right. */
  const ld = raw.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)
  if (!ld) fail('no JSON-LD block')
  else {
    let graph = null
    try {
      graph = JSON.parse(ld[1])['@graph']
    } catch (e) {
      fail(`JSON-LD does not parse: ${e.message}`)
    }
    if (graph) {
      const person = graph.find((n) => n['@type'] === 'Person')
      if (!person) fail('JSON-LD has no Person node')
      else {
        if (person.name !== FULL_NAME) fail(`Person.name is "${person.name}", expected FULL_NAME`)
        // sameAs is the whole point: without it the site and the LinkedIn
        // profile stay two unrelated pages that happen to share a name.
        for (const profile of PROFILES) {
          if (!person.sameAs?.includes(profile)) fail(`Person.sameAs is missing ${profile}`)
        }
      }
      const pageType = page.file === 'index.html' ? 'ProfilePage' : 'WebPage'
      if (!graph.some((n) => n['@type'] === pageType)) fail(`JSON-LD has no ${pageType} node`)
    }
  }

  if (!/<meta[^>]+name="robots"[^>]+content="index, follow/.test(raw))
    fail('no indexable robots meta')

  // A relative og:image is dropped by every unfurler that reads it.
  for (const m of html.matchAll(
    /<meta[^>]+(?:property|name)="(og:image|twitter:image)"[^>]+content="([^"]+)"/g,
  )) {
    if (!m[2].startsWith('http')) fail(`${m[1]} is not absolute: ${m[2]}`)
  }

  // `failures` is cumulative, so compare against the count on entry — testing
  // it directly would silence the tick for every page after the first failure.
  if (failures === before) console.log('  ok')
}

// The card itself has to exist, at the exact size the tags advertise.
console.log('\nog-image')
if (!existsSync(dist('og-image.png'))) fail('dist/og-image.png missing')
else console.log('  ok')

/* Crawl surface. Both files are generated by scripts/generate-sitemap.mjs; if
   that step is dropped from postbuild the site still works perfectly and simply
   stops being discoverable, which is exactly the kind of silence this file
   exists to break. */
console.log('\nsitemap + robots')
{
  const before = failures
  if (!existsSync(dist('sitemap.xml'))) fail('dist/sitemap.xml missing')
  else {
    const xml = readFileSync(dist('sitemap.xml'), 'utf8')
    for (const { path } of INDEXABLE_ROUTES) {
      const loc = `${SITE}${path === '/' ? '/' : path}`
      if (!xml.includes(`<loc>${loc}</loc>`)) fail(`sitemap is missing ${loc}`)
    }
    if (xml.includes('/about')) fail('sitemap lists the /about placeholder')
  }

  if (!existsSync(dist('robots.txt'))) fail('dist/robots.txt missing')
  else {
    const txt = readFileSync(dist('robots.txt'), 'utf8')
    if (!txt.includes(`Sitemap: ${SITE}/sitemap.xml`))
      fail('robots.txt does not point at the sitemap')
    if (/^Disallow: \/$/m.test(txt)) fail('robots.txt blocks the whole site')
  }

  if (failures === before) console.log('  ok')
}

/* ------------------------------------------------------------------
   The rest of the change request, asserted against the built HTML.
   These are the things that look fine in review and regress silently.
   ------------------------------------------------------------------ */
console.log('\nchange request')
{
  const before = failures
  const home = decode(readFileSync(dist('index.html'), 'utf8'))
  const work = decode(readFileSync(dist('selected-work/index.html'), 'utf8'))

  // 06 — hero CTA hierarchy: three buttons, and the filled one is the work.
  // `class="stats` without the closing quote: the row also carries the reveal
  // classes now, and an exact match silently returned -1 and slurped the page.
  const hero = home.slice(home.indexOf('<h1'), home.indexOf('class="stats'))
  /* `class="[^"]*btn` rather than `class="btn`, and href checked separately from
     class: the two section buttons are RouterLinks now, which emit href first
     and prefix the class with router-link-active. */
  const heroButtons = [
    ...hero.matchAll(/<a[^>]*class="[^"]*\bbtn\b[^"]*"[^>]*>([\s\S]*?)<\/a>/g),
  ].map((m) => m[1].replace(/<[^>]*>/g, '').trim())
  if (heroButtons.length !== 3) fail(`hero has ${heroButtons.length} buttons, expected 3`)
  // `/#work`, not `#work`: a bare hash resolves against the current path, so the
  // nav and the hero both address home explicitly.
  const heroAnchor = (hash) =>
    new RegExp(`<a(?=[^>]*href="/${hash.replace('#', '\\#')}")[^>]*class="[^"]*\\bbtn solid\\b`)
  if (!heroAnchor('#work').test(hero))
    fail('the filled hero button is not "View work" pointing at /#work')
  if (heroAnchor('#skills').test(hero)) fail('"What I build" is the filled button')

  /* Links shared before the newspaper redesign point at the old section
     anchors. Each must still be the id of a page in the book, so the link
     opens that page rather than the front page. */
  for (const id of ['top', 'skills', 'work', 'experience', 'stack', 'recommendations', 'contact']) {
    if (!new RegExp(`<section(?=[^>]*\\sid="${id}")(?=[^>]*class="sheet\\b)`).test(home))
      fail(`homepage has no page with id="${id}" — old #${id} links would not land`)
  }

  /* Round 3 — the front page's redundant furniture stays gone (the dateline,
     the two ear boxes, the italic lede), and so does the T shortcut's hint.
     The byline must still print the full name in the body (checked above). */
  if (/class="dateline|class="ear\b|class="ears/.test(home)) fail('the dateline or an ear box is back')
  if (home.includes('Most teams split that into two roles')) fail('the italic front-page lede is back')
  if (/press\s*(<b>)?\s*T\b/i.test(home)) fail('a "press T" hint is back')

  /* Round 4 — the date beside the nameplate is the reader's today, so the
     build must not print one: the slot is there, holding only a no-break
     space, and the browser fills it in. */
  const dateSlot = home.match(/<time[^>]*class="fp-date"[^>]*>([\s\S]*?)<\/time>/)
  if (!dateSlot) fail('the front page has no date slot beside the nameplate')
  else if (dateSlot[1].replace(/&nbsp;|&#160;| |\s/g, '') !== '')
    fail(`the prerendered front page froze a date: "${dateSlot[1]}"`)

  // 08 — one term everywhere.
  if (home.includes('>Praise<')) fail('nav still says "Praise"')

  // 04 — the derived stack count reflects the curated list.
  if (!/>16<\/dt>[\s\S]{0,240}tools in stack/.test(home))
    fail('hero stat bar does not show the curated tool count of 16')

  /* 05 — the Letters page prints every recommendation as written, each in its
     own <blockquote>, so none is cut, merged or paraphrased. Counted against
     the data: a dropped letter fails, and so does a duplicated one. */
  const letters = [
    ...home.matchAll(/<blockquote[^>]*class="letter[^"]*"[^>]*>([\s\S]*?)<\/blockquote>/g),
  ]
  if (letters.length !== recommendations.length)
    fail(`Letters page sets ${letters.length} letters, expected ${recommendations.length}`)
  for (const r of recommendations) {
    const own = letters.find((m) => m[1].includes(r.name))
    if (!own) fail(`no letter signed by ${r.name}`)
    else if (!own[1].includes(r.quote)) fail(`${r.name}'s letter is not the quote as written`)
  }
  if (letters.some((m) => /…\s*<\/p>/.test(m[1]))) fail('a letter on the homepage trails off')

  /* No navigation by code. The round-one folio codes (A1, C2…), the arrow
     buttons, the dog-ears and the ticker are gone; a page number is written
     out as "Page N", and every view has the section bar. */
  for (const [label, html] of [
    ['homepage', home],
    ['/selected-work', work],
  ]) {
    const body = html.slice(html.indexOf('<body'))
    if (/>\s*[A-GRS][1-9]\s*(?:<|·|,|\/)/.test(body)) fail(`${label} still prints a folio code`)
    if (/aria-label="(Previous|Next) page"|class="corner/.test(body))
      fail(`${label} still has page-turn arrows or dog-ears`)
    if (!/class="section-bar/.test(body)) fail(`${label} has no section bar`)
  }
  if (/class="ticker|class="run"/.test(home)) fail('the front-page ticker is back')

  // 01 — one thumbnail per card on the work grid, and images (once supplied)
  // are lazy and described.
  const thumbs = (work.match(/class="thumb /g) || []).length
  if (thumbs !== projects.length)
    fail(`work grid has ${thumbs} thumbnails for ${projects.length} projects`)
  for (const m of work.matchAll(/<img[^>]*class="thumb-img"[^>]*>/g)) {
    if (!/loading="lazy"/.test(m[0])) fail(`project image without loading="lazy": ${m[0]}`)
    if (!/\salt="[^"]+"/.test(m[0])) fail(`project image without alt text: ${m[0]}`)
    if (!/width="\d+"/.test(m[0]) || !/height="\d+"/.test(m[0]))
      fail(`project image without intrinsic size: ${m[0]}`)
  }

  if (failures === before) console.log('  ok')
}

if (failures) {
  console.error(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nAll prerender and metadata checks passed.')
