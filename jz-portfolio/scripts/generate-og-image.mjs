/* Renders public/og-image.png — the 1200x630 card that LinkedIn, Slack and
   the rest show when the URL is pasted.

   It is the homepage hero at card scale: the near-black stage, the light from
   above right, the blue haze in the lower corners, the stacked headline and
   two of the pinned glass project cards. Colours are the tokens in main.css;
   headline, cards and logo are read from the same data and files the site
   uses, so the card cannot drift away from the site it advertises. PNG and
   not SVG: no major unfurler renders SVG for og:image.

   Run with `npm run og-image`. */

import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { HEADLINE, FULL_NAME, JOB_TITLE, SITE_URL } from '../src/data/site.js'
import { projects, HERO_PICKS } from '../src/data/projects.js'

const here = (p) => fileURLToPath(new URL(p, import.meta.url))

const W = 1200
const H = 630

// Tokens, from src/assets/main.css
const BG = '#08080a'
const INK = '#ededee'
const MUTE = '#8d8d94'
const BLUE = '#3d82e8'
const BLUE_3 = '#2556b3'

/* Inter Tight and JetBrains Mono are webfonts on the site. A headless
   renderer has neither, so the card asks for them first and then names heavy
   system faces that keep the headline's black, condensed weight. */
const SANS = "'Inter Tight', 'Arial Black', 'Segoe UI Black', 'DejaVu Sans', sans-serif"
const MONO = "'JetBrains Mono', Consolas, 'DejaVu Sans Mono', monospace"
// Body copy on the cards: Inter Tight at its regular weight, then plain sans faces.
const TEXT = "'Inter Tight', 'Segoe UI', Arial, 'DejaVu Sans', sans-serif"

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* The nav's logo, as PNG: librsvg does not decode WebP inside an SVG. */
const LOGO_H = 44
const LOGO_W = Math.round((LOGO_H * 390) / 160)
const logo = await sharp(here('../src/assets/images/jzoa-logo.webp'))
  .resize({ height: LOGO_H * 2 })
  .png()
  .toBuffer()
const logoHref = `data:image/png;base64,${logo.toString('base64')}`

/* ---------- headline ---------- */
const HL_SIZE = 106
const HL_LINE = HL_SIZE * 0.85
const HL_TOP = H / 2 - (HL_LINE * HEADLINE.length) / 2 + HL_SIZE * 0.72
const headline = HEADLINE.map(
  (line, i) =>
    `<text x="${W / 2}" y="${(HL_TOP + i * HL_LINE).toFixed(1)}">${esc(line.toUpperCase())}</text>`,
).join('\n    ')

/* ---------- cards: the first and third hero picks, where the site sets them ---------- */
const wrap = (s, max) => {
  const out = []
  let line = ''
  for (const word of s.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      out.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) out.push(line)
  return out
}

const CW = 200
const CH = 188
const card = (slug, x, y, rot) => {
  const index = projects.findIndex((p) => p.slug === slug)
  const p = projects[index]
  const accent = p.accent[1]
  const lines = wrap(p.blurb || p.description, 27).slice(0, 4)
  return `
  <g transform="translate(${x} ${y}) rotate(${rot} ${CW / 2} ${CH / 2})">
    <rect x="0" y="16" width="${CW}" height="${CH}" rx="14" fill="#000" opacity="0.55" filter="url(#soft)"/>
    <rect width="${CW}" height="${CH}" rx="14" fill="url(#glass)"/>
    <rect width="${CW}" height="${CH}" rx="14" fill="url(#sheen)"/>
    <rect x="0.5" y="0.5" width="${CW - 1}" height="${CH - 1}" rx="13.5" fill="none" stroke="#fff" stroke-opacity="0.12"/>
    <line x1="14" y1="1" x2="${CW - 14}" y2="1" stroke="#fff" stroke-opacity="0.22"/>
    <text font-family="${TEXT}" font-size="13" fill="#c6c6cc">${lines
      .map((l, i) => `<tspan x="15" y="${30 + i * 17.5}">${esc(l)}</tspan>`)
      .join('')}</text>
    <circle cx="${CW - 16}" cy="16" r="9" fill="${accent}" opacity="0.35" filter="url(#soft)"/>
    <circle cx="${CW - 16}" cy="16" r="4" fill="${accent}"/>
    <text x="15" y="${CH - 15}" font-family="${MONO}" font-size="10" fill="${MUTE}">/${String(index + 1).padStart(2, '0')}</text>
    <text x="${CW - 15}" y="${CH - 15}" text-anchor="end" font-family="${SANS}" font-size="21" font-weight="800" letter-spacing="-0.6" fill="${INK}">${esc(p.name)}</text>
    <circle cx="${CW / 2}" cy="2" r="16" fill="${BLUE}" opacity="0.4" filter="url(#soft)"/>
    <circle cx="${CW / 2}" cy="2" r="10" fill="url(#pin)"/>
  </g>`
}

const host = SITE_URL.replace(/^https?:\/\//, '').toUpperCase()

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="hazeL" cx="0" cy="${H * 0.82}" r="${W * 0.5}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${BLUE}" stop-opacity="0.34"/>
      <stop offset="1" stop-color="${BLUE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hazeR" cx="${W * 1.04}" cy="${H * 0.76}" r="${W * 0.42}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${BLUE_3}" stop-opacity="0.3"/>
      <stop offset="1" stop-color="${BLUE_3}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.75"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.92" stop-color="#fff" stop-opacity="0.03"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glare">
      <stop offset="0" stop-color="#fff" stop-opacity="0.95"/>
      <stop offset="0.35" stop-color="#fff" stop-opacity="0.25"/>
      <stop offset="0.7" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pool">
      <stop offset="0" stop-color="#fff" stop-opacity="0.15"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <!-- the headline, lit from above right the way the hero rests -->
    <radialGradient id="hl" cx="${W * 0.6}" cy="${H * 0.24}" r="${W * 0.62}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.12" stop-color="#e6e6ea"/>
      <stop offset="0.4" stop-color="#7a7a82"/>
      <stop offset="0.72" stop-color="#34343a"/>
      <stop offset="1" stop-color="#1e1e22"/>
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0.85">
      <stop offset="0" stop-color="#2a2b31" stop-opacity="0.92"/>
      <stop offset="0.45" stop-color="#15161b" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#1c1d23" stop-opacity="0.9"/>
    </linearGradient>
    <radialGradient id="sheen" cx="0.15" cy="0" r="0.75">
      <stop offset="0" stop-color="#fff" stop-opacity="0.13"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pin" cx="0.34" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#e6f0ff"/>
      <stop offset="0.16" stop-color="#8dbcf7"/>
      <stop offset="0.46" stop-color="${BLUE}"/>
      <stop offset="1" stop-color="#1b3f8c"/>
    </radialGradient>
    <filter id="beamBlur" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="glareBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect width="${W}" height="${H}" fill="url(#hazeL)"/>
  <rect width="${W}" height="${H}" fill="url(#hazeR)"/>

  <!-- the light: a beam from a source above the top right, its pool, the glare -->
  <ellipse cx="${W * 0.55}" cy="${H * 0.5}" rx="${W * 0.42}" ry="${H * 0.46}" fill="url(#pool)"/>
  <g filter="url(#beamBlur)" transform="translate(${W * 0.66} ${-H * 0.18}) rotate(18)">
    <polygon points="-22,0 22,0 ${W * 0.24},${H * 1.15} ${-W * 0.24},${H * 1.15}" fill="url(#cone)"/>
  </g>
  <circle cx="${W * 0.66}" cy="${-H * 0.08}" r="${W * 0.13}" fill="url(#glare)" filter="url(#glareBlur)"/>

  <g font-family="${SANS}" font-size="${HL_SIZE}" font-weight="900" letter-spacing="${(-0.055 * HL_SIZE).toFixed(1)}" text-anchor="middle" fill="url(#hl)">
    ${headline}
  </g>

  ${card(HERO_PICKS[0], 46, 300, -9)}
  ${card(HERO_PICKS[2], 954, 92, 8)}

  <image x="56" y="40" width="${LOGO_W}" height="${LOGO_H}" href="${logoHref}" xlink:href="${logoHref}"/>

  <text x="56" y="${H - 44}" font-family="${MONO}" font-size="17" letter-spacing="2.5" fill="${INK}">${esc(FULL_NAME.toUpperCase())}<tspan fill="${MUTE}" dx="14">·</tspan><tspan fill="${MUTE}" dx="14">${esc(JOB_TITLE.toUpperCase())}</tspan></text>
  <text x="${W - 56}" y="${H - 44}" text-anchor="end" font-family="${MONO}" font-size="17" letter-spacing="2.5" fill="${MUTE}">${esc(host)}</text>
</svg>
`

const outDir = here('../public')
mkdirSync(outDir, { recursive: true })

// Keep the SVG next to the PNG — it is the editable source for the card.
writeFileSync(here('../public/og-image.svg'), svg)

const out = here('../public/og-image.png')
const info = await sharp(Buffer.from(svg), { density: 144 })
  .resize(W, H, { fit: 'fill' })
  .png({ compressionLevel: 9 })
  .toFile(out)

console.log(`Wrote ${out} — ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} kB`)

if (info.width !== 1200 || info.height !== 630) {
  console.error(`Expected 1200x630, got ${info.width}x${info.height}`)
  process.exit(1)
}
