<template>
  <section id="about" class="about" aria-labelledby="about-title">
    <h2 id="about-title" class="sr-only">About</h2>

    <!-- Portrait beside the bio. Its own grid, so the sticky portrait is held
         to this row and never slides over the toolkit below. -->
    <div class="intro">
      <!-- The portrait is a small transparent cut-out (620×567), so it is shown
           at its own size, standing on the bottom edge of a dark blue frame,
           not cropped or blown up to fill a photo slot. -->
      <figure class="portrait glass rv">
        <div class="ph">
          <img
            :src="portrait"
            :alt="FULL_NAME"
            width="620"
            height="567"
            loading="lazy"
            decoding="async"
          />
        </div>
        <figcaption class="cap">
          <span>{{ FULL_NAME }}</span
          ><span>{{ JOB_TITLE }}</span>
        </figcaption>
      </figure>

      <!-- Word by word, so each word can brighten as the paragraph scrolls
           through. Rendered from the data, not split in the DOM, so the
           prerendered HTML and the hydrated page match. -->
      <div ref="say" class="say">
        <p v-for="(para, p) in paras" :key="p" :class="p === 0 ? 'say-lead' : 'say-more'">
          <template v-for="w in para" :key="w.i"
            ><span :ref="(el) => (words[w.i] = el)" class="w" :class="{ b: w.em }">{{
              w.text
            }}</span
            >{{ ' ' }}</template
          >
        </p>
      </div>
    </div>

    <!-- Toolkit: one glass panel per group in stack.js. Every tool name is
         real text; logos are decoration and hidden from screen readers. The
         chips are plain list items, not links, so they take no focus. -->
    <div id="toolkit" class="kit" aria-labelledby="kit-title">
      <h3 id="kit-title" class="sr-only">Toolkit</h3>
      <div v-for="(g, p) in kit" :key="g.label" class="kit-panel glass" :style="{ '--p': p }">
        <h4 class="kit-h">
          {{ g.label }}
          <span class="kit-n"
            ><span aria-hidden="true">· </span>{{ g.tools.length
            }}<span class="sr-only"> tools</span></span
          >
        </h4>
        <ul class="tools">
          <li
            v-for="(t, i) in g.tools"
            :key="t.name"
            class="tool"
            :style="{ '--i': i, '--g': t.glow }"
          >
            <span class="ico" aria-hidden="true">
              <template v-if="t.icons">
                <svg
                  v-for="(ic, k) in t.icons"
                  :key="k"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  focusable="false"
                  :style="{ '--c': ic.color }"
                >
                  <path :d="ic.path" />
                </svg>
              </template>
              <span v-else class="mono" :style="{ '--c': t.glow }">{{ t.mono }}</span>
            </span>
            <span class="tn">{{ t.name }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- id="experience" keeps links to the old Experience page working. -->
    <div id="experience" class="xp">
      <h3 class="xp-h">Experience</h3>
      <ol>
        <li v-for="x in experience" :key="x.role" class="xp-row rv">
          <span class="yr">{{ x.period }}</span>
          <div>
            <p class="rl">{{ x.role }}</p>
            <p class="org">{{ x.org }}</p>
            <p class="ds">{{ x.description }}</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import {
  siFigma,
  siElementor,
  siWebflow,
  siVuedotjs,
  siReact,
  siNuxt,
  siRekaui,
  siTailwindcss,
  siHtml5,
  siCss,
  siJavascript,
  siClaudecode,
  siGooglegemini,
  siGithubcopilot,
} from 'simple-icons'
import portrait from '../assets/images/hero-avatar-bnw.webp'
import { ABOUT, FULL_NAME, JOB_TITLE } from '../data/site'
import { experience } from '../data/experience'
import { stack } from '../data/stack'
import { useScrollScene, clamp } from '../composables/useScrollScenes'

/* ---------- toolkit ----------
   Logos come from simple-icons, one import per icon used. A tool the package
   has no icon for gets a two-letter monogram in the same chip, coloured with
   the brand's main colour on hover. "HTML/CSS/JS" is one entry in stack.js
   (see the note there), so its chip carries all three logos. */
const ICONS = {
  Figma: [siFigma],
  Elementor: [siElementor],
  Webflow: [siWebflow],
  Vue: [siVuedotjs],
  React: [siReact],
  Nuxt: [siNuxt],
  'Reka UI': [siRekaui],
  Tailwind: [siTailwindcss],
  'HTML/CSS/JS': [siHtml5, siCss, siJavascript],
  'Claude Code': [siClaudecode],
  Gemini: [siGooglegemini],
  'GitHub Copilot': [siGithubcopilot],
}
const MONOGRAMS = {
  Photoshop: { mono: 'Ps', hex: '31A8FF' },
  Canva: { mono: 'Ca', hex: '00C4CC' },
  ChatGPT: { mono: 'CG', hex: '10A37F' },
  'Microsoft Copilot': { mono: 'MC', hex: '0078D4' },
}

/* A brand colour has to show on #08080a. Near-black brands (GitHub Copilot)
   use the page's ink; dark ones (Elementor) are mixed towards white until they
   reach 3:1 against the background. */
function legible(hex) {
  const rgb = [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16))
  const lum = (c) => {
    const [r, g, b] = c.map((v) => {
      v /= 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  if (lum(rgb) < 0.02) return '#ededee'
  let c = rgb
  for (let t = 0; lum(c) < 0.11 && t <= 1; t += 0.05) c = rgb.map((v) => v + (255 - v) * t)
  return '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
}

const kit = stack.map((g) => ({
  label: g.label,
  tools: g.items.map((name) => {
    const icons = ICONS[name]
    if (icons) {
      const list = icons.map((ic) => ({ path: ic.path, color: legible(ic.hex) }))
      return { name, icons: list, glow: list[0].color }
    }
    const m = MONOGRAMS[name]
    if (!m) throw new Error(`AboutSection: no icon or monogram for "${name}"`)
    return { name, mono: m.mono, glow: legible(m.hex) }
  }),
}))

/* The words of the first paragraph's last sentence ("I build.") brighten to
   blue rather than white. Purely a style on existing words. */
let n = 0
const paras = ABOUT.map((text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => ({ text: word, i: n++, em: false })),
)
{
  const first = paras[0]
  const stop = first.findIndex((w) => w.text.endsWith('.'))
  if (stop > 0) for (let k = Math.max(0, stop - 1); k <= stop; k++) first[k].em = true
}

const say = ref(null)
const words = []

useScrollScene(() => {
  let lit = -1
  const total = words.length
  return {
    el: say.value,
    update({ rect, H }) {
      const next = Math.min(
        total,
        Math.floor(clamp((H * 0.85 - rect.top) / (rect.height + H * 0.3)) * total * 1.08),
      )
      if (next === lit) return
      // only the words whose state changed; everything on the first pass
      const from = lit < 0 ? 0 : Math.min(lit, next)
      const to = lit < 0 ? total : Math.max(lit, next)
      for (let i = from; i < to; i++) {
        const w = words[i]
        if (!w) continue
        if (i < next) w.dataset.on = ''
        else delete w.dataset.on
      }
      lit = next
    },
    reset() {
      for (const w of words) if (w) delete w.dataset.on
      lit = -1
    },
  }
})
</script>

<style scoped>
.about {
  padding: 16vh var(--pad) 12vh;
  max-width: 1440px;
  margin: 0 auto;
  --cols: minmax(0, 0.72fr) minmax(0, 1.28fr);
  --gap: clamp(24px, 5vw, 90px);
}
.intro,
.xp {
  display: grid;
  grid-template-columns: var(--cols);
  gap: var(--gap);
  align-items: start;
}

/* ---------- portrait ---------- */
.portrait {
  margin: 0;
  border-radius: 22px;
  padding: 10px;
}
.ph {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background:
    radial-gradient(80% 60% at 30% 15%, rgba(125, 179, 245, 0.32), transparent 60%),
    radial-gradient(70% 60% at 90% 100%, rgba(37, 86, 179, 0.55), transparent 65%),
    linear-gradient(180deg, #101422, #0b0d16);
}
.ph img {
  display: block;
  width: 88%;
  max-width: 620px;
  height: auto;
  filter: contrast(1.05);
}
.cap {
  position: absolute;
  left: 22px;
  right: 22px;
  top: 20px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--mono);
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #d6d6db;
  z-index: 2;
}

/* ---------- bio ---------- */
.say p {
  margin: 0;
}
.say-lead {
  font-size: clamp(28px, 3.8vw, 62px);
  line-height: 1.08;
  letter-spacing: -0.035em;
  font-weight: 600;
  text-wrap: balance;
}
.say-more {
  margin-top: clamp(18px, 2.4vw, 32px) !important;
  font-size: clamp(18px, 1.75vw, 28px);
  line-height: 1.35;
  letter-spacing: -0.02em;
  font-weight: 500;
  color: #d9d9de;
  max-width: 44ch;
}
.w.b {
  color: var(--blue-2);
}
/* With the loop on, words start dim and brighten as they scroll in. */

/* ---------- toolkit ---------- */
.kit {
  margin-top: clamp(64px, 11vh, 120px);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(12px, 1.4vw, 20px);
  align-items: stretch;
}
.kit-panel {
  border-radius: 20px;
  padding: clamp(18px, 1.8vw, 26px);
}
.kit-h {
  margin: 0 0 18px;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.kit-n {
  font-weight: 500;
  color: var(--mute);
  font-variant-numeric: tabular-nums;
}
.tools {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tool {
  --g: var(--blue-2);
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 38px;
  padding: 8px 13px 8px 11px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--line);
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: #d9d9de;
  transition:
    border-color 0.35s var(--ease),
    background-color 0.35s var(--ease),
    box-shadow 0.45s var(--ease);
}
.ico {
  display: inline-flex;
  gap: 4px;
  flex: none;
}
.ico svg {
  display: block;
  fill: var(--mute);
  transition: fill 0.35s var(--ease);
}
.mono {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 4px;
  border: 1.25px solid var(--mute);
  font-size: 7.5px;
  font-weight: 800;
  letter-spacing: 0;
  line-height: 1;
  color: var(--mute);
  transition:
    color 0.35s var(--ease),
    border-color 0.35s var(--ease);
}
.tool:hover {
  border-color: color-mix(in srgb, var(--g) 45%, transparent);
  background-color: color-mix(in srgb, var(--g) 9%, rgba(255, 255, 255, 0.03));
  box-shadow: 0 10px 32px -10px color-mix(in srgb, var(--g) 70%, transparent);
}
.tool:hover .ico svg {
  fill: var(--c);
}
.tool:hover .mono {
  color: var(--c);
  border-color: var(--c);
}

/* ---------- experience ---------- */
.xp {
  margin-top: clamp(64px, 11vh, 120px);
}
.xp-h {
  margin: 0;
  padding-top: 20px;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--ink);
}
.xp ol {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--line);
}
.xp-row {
  display: grid;
  grid-template-columns: clamp(96px, 11vw, 150px) minmax(0, 1fr);
  gap: clamp(10px, 2vw, 24px);
  align-items: baseline;
  padding: 20px 0;
  border-bottom: 1px solid var(--line);
}
.xp-row p {
  margin: 0;
}
.yr {
  font-family: var(--mono);
  font-size: 11.5px;
  color: var(--mute);
}
.rl {
  font-size: clamp(17px, 1.6vw, 22px);
  font-weight: 700;
  letter-spacing: -0.025em;
}
.org {
  margin-top: 4px !important;
  font-size: 14px;
  color: var(--mute);
}
.ds {
  margin-top: 10px !important;
  max-width: 62ch;
  font-size: 15px;
  line-height: 1.55;
  color: #b9b9c0;
}

/* Tablet: the panels stack, chips two-up. */
@media (max-width: 1024px) {
  .kit {
    grid-template-columns: minmax(0, 1fr);
  }
  .tools {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
/* Phone: one column throughout, chips wrap to their own width. */
@media (max-width: 720px) {
  .about {
    padding-top: 12vh;
  }
  .intro,
  .xp {
    grid-template-columns: 1fr;
  }
  .xp {
    gap: 14px;
  }
  .xp-h {
    padding-top: 0;
  }
  .portrait {
    width: min(78%, 340px);
  }
  .tools {
    display: flex;
  }
  .xp-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}

/* ---------- toolkit reveal ----------
   Visible by default. Where scroll-driven animation exists and motion is
   allowed, each panel rises in on its own view timeline and its chips follow
   one after another on the same timeline, so the order holds whether the
   panels sit side by side or stack. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .kit-panel {
      view-timeline: --kp block;
      animation: kit-in linear both;
      animation-timeline: --kp;
      animation-range: cover calc(var(--p) * 3%) cover calc(18% + var(--p) * 3%);
    }
    .tool {
      animation: tool-in linear both;
      animation-timeline: --kp;
      animation-range: cover calc(6% + var(--p) * 3% + var(--i) * 2.2%) cover
        calc(20% + var(--p) * 3% + var(--i) * 2.2%);
    }
  }
}
@keyframes kit-in {
  from {
    opacity: 0;
    transform: translateY(36px);
  }
}
@keyframes tool-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.96);
  }
}
</style>

<!-- Rules keyed to a class on <html> (.scenes, .motion, .ready). Unscoped,
     because Vue's scoped :global(.x) .y compiles to a bare .x; every selector
     here starts from this section's root class instead, so none can leak. -->
<style>
.scenes .about .portrait {
  position: sticky;
  top: calc(var(--nav-h) + 6vh);
}
.scenes .about .xp-h {
  position: sticky;
  top: calc(var(--nav-h) + 6vh);
}
.scenes .about .w {
  opacity: 0.14;
  transition: opacity 0.35s;
}
.scenes .about .w[data-on] {
  opacity: 1;
}
@media (max-width: 720px) {
  .scenes .about .portrait,
  .scenes .about .xp-h {
    position: relative;
    top: 0;
  }
}
</style>
