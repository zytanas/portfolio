/* WCAG contrast audit for the six theme combinations.
   The palette lives in custom properties across a 2 x 3 matrix (mode x ink),
   which no automated page scanner walks on its own — it only ever sees the one
   theme that happens to be active. So the ramps are mirrored here and checked
   exhaustively instead.

   Run with `npm run check-contrast`. Exits non-zero on any failure, so it can
   gate a build. */

const AA_BODY = 4.5

// Mirrors the ramps in src/assets/main.css. Keep in step with them.
//
// `surfaces` are everything body text sits on: the paper, the boxed panels
// (surface) and the back of a sheet / tinted boxes (surface-2). `pairs` are
// the one-off combinations: the press-red accent used as link-hover text on
// the paper, paper-coloured text on a red kicker tab, and the control bar,
// which sits on the desk outside the paper.
const THEMES = {
  'dark / neutral': {
    surfaces: { bg: '#1a1a19', surface: '#1f1f1e', 'surface-2': '#252524' },
    text: { text: '#e8e7e3', 'text-dim': '#b3b1ab', 'text-faint': '#97958f' },
    pairs: { accent: ['#e46e54', '#1a1a19'], 'on-accent': ['#140c09', '#e46e54'], 'desk-ink': ['#e8e7e3', '#0b0b0b'], 'desk-dim': ['#a3a19b', '#0b0b0b'] },
  },
  'light / neutral': {
    surfaces: { bg: '#ebe9e4', surface: '#e4e2dc', 'surface-2': '#dcd9d2' },
    text: { text: '#1a1a19', 'text-dim': '#474643', 'text-faint': '#5c5a55' },
    pairs: { accent: ['#9a2b1d', '#ebe9e4'], 'on-accent': ['#f4eee0', '#9a2b1d'], 'desk-ink': ['#e4e2dc', '#262625'], 'desk-dim': ['#a5a39e', '#262625'] },
  },
  'dark / warm': {
    surfaces: { bg: '#1b1915', surface: '#211e19', 'surface-2': '#26231d' },
    text: { text: '#ece4d2', 'text-dim': '#b9af9c', 'text-faint': '#9c927f' },
    pairs: { accent: ['#e46e54', '#1b1915'], 'on-accent': ['#140c09', '#e46e54'], 'desk-ink': ['#ece4d2', '#0e0d0b'], 'desk-dim': ['#a39c90', '#0e0d0b'] },
  },
  'light / warm': {
    surfaces: { bg: '#eee6d3', surface: '#e7dfcb', 'surface-2': '#e3d9c2' },
    text: { text: '#1c1a16', 'text-dim': '#4b453b', 'text-faint': '#62594b' },
    pairs: { accent: ['#9a2b1d', '#eee6d3'], 'on-accent': ['#f4eee0', '#9a2b1d'], 'desk-ink': ['#e9e0cc', '#2a2622'], 'desk-dim': ['#a69c8a', '#2a2622'] },
  },
  'dark / cool': {
    surfaces: { bg: '#171a1d', surface: '#1c2024', 'surface-2': '#22272b' },
    text: { text: '#e3e8eb', 'text-dim': '#aab3ba', 'text-faint': '#8e98a0' },
    pairs: { accent: ['#e46e54', '#171a1d'], 'on-accent': ['#140c09', '#e46e54'], 'desk-ink': ['#e3e8eb', '#0a0c0e'], 'desk-dim': ['#9aa3aa', '#0a0c0e'] },
  },
  'light / cool': {
    surfaces: { bg: '#e6e9ea', surface: '#dfe3e5', 'surface-2': '#d6dbde' },
    text: { text: '#15191c', 'text-dim': '#424a51', 'text-faint': '#56606a' },
    pairs: { accent: ['#9a2b1d', '#e6e9ea'], 'on-accent': ['#f4eee0', '#9a2b1d'], 'desk-ink': ['#dfe3e5', '#1f2428'], 'desk-dim': ['#9aa3aa', '#1f2428'] },
  },
}

const channel = (c) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  )
}

const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

let failures = 0

for (const [name, { surfaces, text, pairs }] of Object.entries(THEMES)) {
  console.log(`\n${name}`)
  for (const [textName, textHex] of Object.entries(text)) {
    for (const [surfaceName, surfaceHex] of Object.entries(surfaces)) {
      const r = ratio(textHex, surfaceHex)
      const ok = r >= AA_BODY
      if (!ok) failures++
      const label = `${textName} on ${surfaceName}`.padEnd(26)
      console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label} ${r.toFixed(2)}:1`)
    }
  }
  for (const [pairName, [fg, bg]] of Object.entries(pairs)) {
    const r = ratio(fg, bg)
    const ok = r >= AA_BODY
    if (!ok) failures++
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${pairName.padEnd(26)} ${r.toFixed(2)}:1`)
  }
}

if (failures) {
  console.error(`\n${failures} pair(s) below WCAG AA (${AA_BODY}:1).`)
  process.exit(1)
}
console.log(`\nAll pairs clear WCAG AA (${AA_BODY}:1).`)
