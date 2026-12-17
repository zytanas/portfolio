/* Asserts that the built HTML actually contains what it is supposed to.
   The failure this guards against is silent: the app still works perfectly in
   a browser when prerendering breaks, and only crawlers and unfurlers — who
   never report back — see the empty document.

   Run after the build, as `npm run verify` (postbuild runs it). */

import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { projects } from '../src/data/projects.js'
import { recommendations } from '../src/data/recommendations.js'
import { stack } from '../src/data/stack.js'
import {
  SITE_URL,
  FULL_NAME,
  PROFILES,
  EMAIL,
  HEADLINE,
  INDEXABLE_ROUTES,
} from '../src/data/site.js'

const dist = (p) => fileURLToPath(new URL(`../dist/${p}`, import.meta.url))
const SITE = SITE_URL
const study = projects.find((p) => p.study)

const PAGES = [
  {
    file: 'index.html',
    url: `${SITE}/`,
    contains: [
      FULL_NAME,
      ...HEADLINE,
      'The colors are hiding in the',
      'Open a',
      'pull request.',
      EMAIL,
      ...projects.flatMap((p) => [p.name, p.description]),
    ],
  },
  {
    file: 'work/vibeteams/index.html',
    url: `${SITE}/work/vibeteams`,
    contains: [
      study.name,
      study.study.tagline,
      study.outcome.body,
      ...study.study.beats.flatMap((b) => [
        b.label,
        ...(b.body ? [b.body] : []),
        ...(b.items || []).flatMap((it) => [it.lead, it.body]),
      ]),
    ],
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

// Decode the entities the renderer emits so plain-text assertions still match.
const decode = (s) =>
  s
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&hellip;|&#8230;/g, '…')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

// Text content of a fragment: tags and comments out, whitespace collapsed.
const text = (s) =>
  decode(s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim()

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
  const body = raw.slice(raw.indexOf('<body'))
  const bodyText = text(body.replace(/<script[\s\S]*?<\/script>/g, ''))

  // The bug being guarded against: a body containing nothing but the mount div.
  if (bodyText.length < 1500) fail('body is essentially empty — content is not in the HTML')

  for (const needle of page.contains) {
    if (!bodyText.includes(needle.replace(/\s+/g, ' '))) fail(`missing content: "${needle}"`)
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

  /* The stylesheet has to be in <head>, as a real stylesheet. vite-ssg turns
     beasties on whenever the package is installed, and its default preload
     mode moves the real link to the end of <body>: a fully prerendered page
     painted with no CSS until that link lands. beastiesOptions: false in
     vite.config.js prevents it; this keeps it prevented. */
  const head = raw.slice(0, raw.indexOf('</head>'))
  const tail = raw.slice(raw.indexOf('</head>'))
  if (!/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"/.test(head))
    fail('no app stylesheet in <head> — the page paints unstyled')
  if (/<link[^>]+rel="stylesheet"[^>]+href="\/assets\/[^"]+\.css"/.test(tail))
    fail('app stylesheet is linked after </head> — it cannot style first paint')

  /* Structured data. A JSON-LD block with a syntax error is discarded whole,
     so parse it here rather than trusting that it looks right. */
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

  for (const m of html.matchAll(
    /<meta[^>]+(?:property|name)="(og:image|twitter:image)"[^>]+content="([^"]+)"/g,
  )) {
    if (!m[2].startsWith('http')) fail(`${m[1]} is not absolute: ${m[2]}`)
  }

  /* Dark only, and nothing left of the newspaper, the theme switch, the
     preloader or the live-viewers widget. */
  if (/data-mode=/.test(raw)) fail('<html> still carries a light/dark data-mode')
  if (!/<meta[^>]+name="theme-color"[^>]+content="#08080a"/.test(raw))
    fail('theme-color is not the dark ground #08080a')
  if (/julia\.theme|jz\.preloader|jz-preloader/.test(raw)) fail('theme or preloader code is back')
  if (
    /class="[^"]*\b(sheet|section-bar|masthead|coupon|folio|press|ad big|sb-live|live-viewers)\b/.test(
      body,
    )
  )
    fail('newspaper, section-bar or live-viewers markup is back')
  if (
    /The Julia Daily|Classifieds|Clip &amp; send|Clip & send|By the numbers|Page \d+ of/.test(html)
  )
    fail('newspaper copy is back')
  if (/class="[^"]*\beyebrow\b/.test(body)) fail('a section eyebrow label is back')

  /* Icons are SVGs now. A text arrow or tick at the end of a link or button is
     the old text-as-icon pattern. */
  if (/[→↗↑✓]\s*(<\/span>\s*)*<\/(a|button)>/.test(body))
    fail('a text character is used as an icon in a link or button')

  if (failures === before) console.log('  ok')
}

/* ------------------------------------------------------------------
   The homepage's structure.
   ------------------------------------------------------------------ */
console.log('\nhomepage structure')
{
  const before = failures
  const raw = readFileSync(dist('index.html'), 'utf8')
  const body = raw.slice(raw.indexOf('<body'))

  // Hero: one h1, the three headline lines, the four pinned cards.
  const h1 = [...body.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)]
  if (h1.length !== 1) fail(`expected one <h1>, found ${h1.length}`)
  else if (text(h1[0][1]) !== HEADLINE.join(' '))
    fail(`hero headline reads "${text(h1[0][1])}", expected "${HEADLINE.join(' ')}"`)
  const cards = (body.match(/<li class="[^"]*\bcard\b/g) || []).length
  if (cards !== 4) fail(`hero has ${cards} project cards, expected 4`)

  // Anchors that old links and the nav point at.
  for (const id of ['top', 'about', 'experience', 'work', 'recs', 'recommendations', 'contact']) {
    if (!new RegExp(`\\sid="${id}"`).test(body)) fail(`no element with id="${id}"`)
  }

  // Work: exactly one item per project, in order, each with its image.
  const items = [...body.matchAll(/<li[^>]*\sid="work-([a-z0-9-]+)"[^>]*class="item"/g)].map(
    (m) => m[1],
  )
  if (items.length !== projects.length)
    fail(`Work has ${items.length} project items, expected ${projects.length}`)
  else if (items.join() !== projects.map((p) => p.slug).join())
    fail(`Work items are out of order: ${items.join(', ')}`)
  const quotes = (body.match(/<blockquote class="quote/g) || []).length
  const wantQuotes = projects.filter((p) => p.quote).length
  if (quotes !== wantQuotes)
    fail(`Work shows ${quotes} key-decision quotes, expected ${wantQuotes}`)
  for (const p of projects) {
    if (!body.includes(`alt="${p.image.alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`))
      fail(`no image with the alt text for ${p.slug}`)
    const href = p.link?.href
    if (href && !body.includes(`href="${href.replace(/&/g, '&amp;')}"`))
      fail(`no link to ${href} for ${p.slug}`)
  }
  for (const m of body.matchAll(/<div class="shot[^>]*>\s*<img[^>]*>/g)) {
    const img = m[0]
    if (!/loading="lazy"/.test(img)) fail(`project image without loading="lazy"`)
    if (!/width="\d+"/.test(img) || !/height="\d+"/.test(img))
      fail(`project image without intrinsic size`)
  }

  /* Kind words: one card per recommendation, each with the full quote as
     written, the name, and title · company. */
  const recs = [...body.matchAll(/<li class="rec glass"[\s\S]*?<\/li>/g)].map((m) => text(m[0]))
  if (recs.length !== recommendations.length)
    fail(`Kind words has ${recs.length} cards, expected ${recommendations.length}`)
  for (const r of recommendations) {
    const card = recs.find((c) => c.includes(r.name))
    if (!card) fail(`no card signed by ${r.name}`)
    else {
      if (!card.includes(r.quote)) fail(`${r.name}'s card is not the quote as written`)
      if (!card.includes(`${r.title} · ${r.company}`))
        fail(`${r.name}'s card has no title · company`)
    }
  }

  // Contact: the Netlify form, wired exactly as before.
  const form = body.match(/<form[^>]*data-netlify="true"[^>]*>[\s\S]*?<\/form>/)
  if (!form) fail('no <form data-netlify="true">')
  else {
    const f = form[0]
    const open = f.slice(0, f.indexOf('>') + 1)
    if (!/\sname="contact"/.test(open)) fail('the form is not name="contact"')
    if (!/\snetlify-honeypot="bot-field"/.test(open)) fail('the form has no netlify-honeypot')
    if (!/\smethod="POST"/i.test(open)) fail('the form does not POST')
    if (!/<input[^>]*type="hidden"[^>]*name="form-name"[^>]*value="contact"/.test(f))
      fail('no hidden form-name=contact input')
    if (!/<input[^>]*name="bot-field"/.test(f)) fail('no bot-field honeypot input')
    for (const name of ['name', 'email', 'message']) {
      if (!new RegExp(`<(input|textarea)[^>]*\\sname="${name}"[^>]*required`).test(f))
        fail(`no required "${name}" field`)
    }
  }
  // The detection form Netlify parses at deploy time.
  if (!/<form name="contact" netlify(="")? netlify-honeypot="bot-field" hidden(="")?>/.test(raw))
    fail('the hidden Netlify detection form is gone from index.html')

  // Contact links: email, LinkedIn, GitHub.
  for (const href of [`mailto:${EMAIL}`, ...PROFILES]) {
    if (!body.includes(`href="${href}"`)) fail(`no contact link to ${href}`)
  }

  /* Toolkit (in About): one panel per stack.js group, headed "<label> · <n>",
     every tool's name as real text, every logo hidden from screen readers. */
  const kit = body.match(/<div id="toolkit"[\s\S]*?(?=<div id="experience")/)
  if (!kit) fail('no Toolkit block (id="toolkit") before the experience list')
  else {
    const k = kit[0]
    const panels = (k.match(/class="kit-panel\b/g) || []).length
    if (panels !== stack.length) fail(`Toolkit has ${panels} panels, expected ${stack.length}`)
    const heads = [...k.matchAll(/<h4[^>]*>([\s\S]*?)<\/h4>/g)].map((m) => text(m[1]))
    for (const g of stack) {
      const want = `${g.label} · ${g.items.length} tools`
      if (!heads.includes(want)) fail(`Toolkit has no heading "${want}" (found: ${heads.join(' | ')})`)
    }
    const names = [...k.matchAll(/<span class="tn"[^>]*>([\s\S]*?)<\/span>/g)].map((m) => text(m[1]))
    const all = stack.flatMap((g) => g.items)
    for (const t of all) if (!names.includes(t)) fail(`Toolkit has no chip for "${t}"`)
    if (names.length !== all.length) fail(`Toolkit has ${names.length} chips, expected ${all.length}`)
    const icos = (k.match(/<span class="ico"/g) || []).length
    const hidden = (k.match(/<span class="ico" aria-hidden="true"/g) || []).length
    if (icos !== all.length || hidden !== icos) fail('a Toolkit logo is not aria-hidden')
    if (/<(a|button)\b|tabindex=/.test(k)) fail('a Toolkit chip is focusable')
  }

  // Removed sections stay removed.
  if (/Shipping since|tools in stack|GMT\+8/.test(body)) fail('the stats row is back')

  if (failures === before) console.log('  ok')
}

/* ------------------------------------------------------------------
   The case study's screenshots and lightbox.
   ------------------------------------------------------------------ */
console.log('\ncase study structure')
if (existsSync(dist('work/vibeteams/index.html'))) {
  const before = failures
  const raw = readFileSync(dist('work/vibeteams/index.html'), 'utf8')
  const body = raw.slice(raw.indexOf('<body'))
  // Images in <main> only: the nav logo is decorative and rightly has alt="".
  const main = body.match(/<main\b[\s\S]*?<\/main>/)?.[0] || ''
  const imgs = [...main.matchAll(/<img\b[^>]*>/g)].map((m) => m[0])
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

  // Every screenshot the study names is on the page, with alt text and its size.
  const { room, creator, dashboard } = study.study.shots
  for (const shot of [room, creator, dashboard]) {
    const base = shot.file.replace(/\.\w+$/, '')
    const tag = imgs.find((t) => new RegExp(`src="[^"]*/${base}[-.][^"]*"`).test(t))
    if (!tag) fail(`no <img> for ${shot.file}`)
    else {
      if (!attr(tag, 'alt')?.trim()) fail(`${shot.file} has no alt text`)
      if (attr(tag, 'width') !== String(shot.width) || attr(tag, 'height') !== String(shot.height))
        fail(`${shot.file} is not sized ${shot.width}×${shot.height}`)
    }
  }
  for (const tag of imgs) if (!attr(tag, 'alt')?.trim()) fail(`an <img> has empty alt: ${tag}`)

  // The lead image loads first; the rest wait.
  const lead = imgs.find((t) => t.includes('vibeteams-teamchat'))
  if (lead && !(/loading="eager"/.test(lead) && /fetchpriority="high"/.test(lead)))
    fail('the lead image is not loading="eager" fetchpriority="high"')

  // The lightbox: a <dialog> with a labelled close button.
  const dialog = body.match(/<dialog\b[\s\S]*?<\/dialog>/)
  if (!dialog) fail('no lightbox <dialog>')
  else if (!/<button[^>]*aria-label="Close"/.test(dialog[0])) fail('the lightbox has no Close button')

  if (!/href="\/#work"/.test(body)) fail('no back link to /#work')
  const next = projects[projects.indexOf(study) + 1]
  if (next && !body.includes(`href="/#work-${next.slug}"`)) fail(`no next-project link to ${next.slug}`)

  if (failures === before) console.log('  ok')
}

console.log('\nog-image')
if (!existsSync(dist('og-image.png'))) fail('dist/og-image.png missing')
else console.log('  ok')

/* Crawl surface. Both files are generated by scripts/generate-sitemap.mjs. */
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
    for (const gone of ['/selected-work', '/recommendation', '/about'])
      if (xml.includes(`${SITE}${gone}<`)) fail(`sitemap still lists ${gone}`)
  }
  for (const gone of ['selected-work/index.html', 'recommendation/index.html', 'about/index.html'])
    if (existsSync(dist(gone))) fail(`dist/${gone} still exists, so its 301 would never fire`)

  if (!existsSync(dist('robots.txt'))) fail('dist/robots.txt missing')
  else {
    const txt = readFileSync(dist('robots.txt'), 'utf8')
    if (!txt.includes(`Sitemap: ${SITE}/sitemap.xml`))
      fail('robots.txt does not point at the sitemap')
    if (/^Disallow: \/$/m.test(txt)) fail('robots.txt blocks the whole site')
  }

  // The old routes' permanent redirects ship with the build.
  if (!existsSync(dist('_redirects'))) fail('dist/_redirects missing')
  else {
    const r = readFileSync(dist('_redirects'), 'utf8')
    for (const [from, to] of [
      ['/selected-work', '/#work'],
      ['/recommendation', '/#recs'],
    ]) {
      if (!new RegExp(`^${from}\\s+${to.replace('#', '\\#')}\\s+301\\s*$`, 'm').test(r))
        fail(`_redirects has no 301 from ${from} to ${to}`)
    }
  }

  if (failures === before) console.log('  ok')
}

if (failures) {
  console.error(`\n${failures} check(s) failed.`)
  process.exit(1)
}
console.log('\nAll prerender and metadata checks passed.')
