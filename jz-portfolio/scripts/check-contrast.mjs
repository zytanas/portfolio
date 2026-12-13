/* WCAG contrast audit for the two themes, light and dark.
   The palette lives in custom properties switched by data-mode on <html>,
   and an automated page scanner only ever sees the one mode that happens to
   be active. So the ramps are mirrored here and both are checked instead.

   Run with `npm run check-contrast`. Exits non-zero on any failure, so it can
   gate a build. */

const AA_BODY = 4.5
// Large type (24px+, or 18.66px+ bold): the red's big figures, the masthead
// highlight bar, section-sized type on the charcoal panel.
const AA_LARGE = 3

// Mirrors the ramps in src/assets/main.css. Keep in step with them.
//
// `surfaces` are everything body text sits on: the paper, the boxed panels
// (surface), the back of a sheet (surface-2) and the .tint-panel (tint). `text` is
// the ink ramp plus --accent-text, the red that small red type uses, so it
// is checked on every surface too. `pairs` are one-off combinations at body
// size: small type on the red fill, and on the charcoal panel. `large` are
// pairs only ever set at large-text sizes. The section bar sits on the paper
// itself, so the ramps above already cover it.
const RED = '#e5413f'
const ON_RED = '#111111'
const cell = (surfaces, text, accentText, panel) => ({
  surfaces,
  text: { ...text, 'accent-text': accentText },
  pairs: {
    'on-accent on accent': [ON_RED, RED],
    'on-panel on panel': ['#efe7d6', panel],
  },
  large: {
    'accent on bg': [RED, surfaces.bg],
    'accent on panel': [RED, panel],
    'text on accent': [text.text, RED],
  },
})
const THEMES = {
  light: cell(
    { bg: '#efe7d6', surface: '#e9e0cd', 'surface-2': '#e3d9c4', tint: '#e6dcc8' },
    { text: '#262626', 'text-dim': '#4b4640', 'text-faint': '#5e574e' },
    '#b42a25',
    '#262626',
  ),
  dark: cell(
    { bg: '#282521', surface: '#2e2b26', 'surface-2': '#34302b', tint: '#3a352f' },
    { text: '#efe7d6', 'text-dim': '#c6bca9', 'text-faint': '#aba190' },
    '#ff7b6f',
    '#161616',
  ),
}

const channel = (c) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return (
    0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  )
}

const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

let failures = 0

for (const [name, { surfaces, text, pairs, large }] of Object.entries(THEMES)) {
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
  for (const [pairName, [fg, bg]] of Object.entries(large)) {
    const r = ratio(fg, bg)
    const ok = r >= AA_LARGE
    if (!ok) failures++
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${`${pairName} (large)`.padEnd(26)} ${r.toFixed(2)}:1`)
  }
}

if (failures) {
  console.error(`\n${failures} pair(s) below WCAG AA (${AA_BODY}:1).`)
  process.exit(1)
}
console.log(`\nAll pairs clear WCAG AA (${AA_BODY}:1).`)
