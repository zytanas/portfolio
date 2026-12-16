<template>
  <section id="top" ref="hero" class="hero" aria-labelledby="hero-title">
    <div class="stage">
      <div class="haze" aria-hidden="true"></div>

      <!-- The light: a beam from a source above the top right, the pool it
           throws, and the glare at the source. It follows the cursor; on
           touch screens it drifts on its own. -->
      <div class="light" aria-hidden="true">
        <div class="light-in">
          <div ref="pool" class="pool"></div>
          <div ref="beam" class="beam"><div class="cone"></div></div>
          <div class="glare"></div>
        </div>
      </div>

      <div ref="wrap" class="hl-wrap">
        <div class="hl-in">
          <h1 id="hero-title" class="hl">
            <template v-for="line in HEADLINE" :key="line"
              ><span class="ln">{{ line }}</span
              >{{ ' ' }}</template
            >
          </h1>
          <!-- The lit copy of the headline, seen through a soft round window
               that moves with the light. The window and the text inside it
               move in opposite directions, so the words stay put and only the
               light travels. Transforms only. -->
          <div ref="lit" class="lit" aria-hidden="true">
            <div ref="litText" class="hl lit-text">
              <span v-for="line in HEADLINE" :key="line" class="ln">{{ line }}</span>
            </div>
          </div>
        </div>
      </div>

      <ul class="cards" aria-label="Featured projects">
        <li
          v-for="(c, i) in cards"
          :key="c.slug"
          :ref="(el) => (cardEls[i] = el)"
          class="card"
          :class="`c${i + 1}`"
          :style="{ '--r': `${c.r}deg`, '--i': i }"
        >
          <a
            class="card-in glass"
            :href="`#work-${c.slug}`"
            :style="{ '--c': c.accent[1] }"
            @click="open($event, c.index)"
          >
            <span class="pin" aria-hidden="true"></span>
            <span class="dot" aria-hidden="true"></span>
            <span class="nm">{{ c.name }}</span>
            <span class="bl">{{ c.blurb }}</span>
            <span class="ix" aria-hidden="true">/{{ pad(c.index + 1) }}</span>
          </a>
        </li>
      </ul>

      <div class="aside">
        <p class="who">{{ FULL_NAME }}</p>
        <p class="role">{{ JOB_TITLE }}</p>
        <p class="tagline serif">{{ TAGLINE }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { FULL_NAME, JOB_TITLE, HEADLINE, TAGLINE } from '../data/site'
import { projects, HERO_PICKS } from '../data/projects'
import { useScrollScene, scenesOn, workNav, clamp } from '../composables/useScrollScenes'

const pad = (n) => String(n).padStart(2, '0')

/* Each card's resting tilt and where it flies on the way out: `dx` sideways
   (in screen widths), `sp` upward speed, `dr` extra spin. */
const FLIGHT = [
  { r: -9, dx: -1, sp: 1, dr: -14 },
  { r: 6, dx: -0.45, sp: 1.3, dr: 10 },
  { r: -5, dx: 0.45, sp: 1.15, dr: -9 },
  { r: 9, dx: 1, sp: 0.9, dr: 14 },
]
const cards = HERO_PICKS.map((slug, i) => {
  const index = projects.findIndex((p) => p.slug === slug)
  const p = projects[index]
  return {
    slug,
    index,
    name: p.name,
    blurb: p.blurb || p.description,
    accent: p.accent,
    ...FLIGHT[i],
  }
})

const hero = ref(null)
const wrap = ref(null)
const lit = ref(null)
const litText = ref(null)
const beam = ref(null)
const pool = ref(null)
const cardEls = []

/* A card is a link to its project's anchor, so it works with no JavaScript
   and with reduced motion. With the pinned Work sequence on, the anchor
   is not where the project shows, so jump through the sequence instead. */
function open(e, index) {
  if (!scenesOn.value || !workNav.goTo) return
  e.preventDefault()
  workNav.goTo(index)
}

/* Pointer: only a real mouse steers the light. */
let mx = 0
let my = 0
let steered = false
const onPointer = (e) => {
  if (e.pointerType !== 'mouse') return
  steered = true
  mx = e.clientX
  my = e.clientY
}
onMounted(() => window.addEventListener('pointermove', onPointer, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('pointermove', onPointer))

useScrollScene(() => {
  let cx = window.innerWidth * 0.55
  let cy = window.innerHeight * 0.4
  let lastHp = ''

  return {
    el: hero.value,
    update({ rect, W, H, t }) {
      // the light: follow the mouse, or drift
      if (!steered) {
        mx = W * (0.52 + 0.2 * Math.sin(t / 2300))
        my = H * (0.42 + 0.1 * Math.cos(t / 2900))
      }
      cx += (mx - cx) * 0.07
      cy += (my - cy) * 0.07

      // progress through the hero's scroll room, 0 → 1
      const hp = clamp(-rect.top / Math.max(1, rect.height - H))
      const hpS = hp.toFixed(4)
      if (hpS !== lastHp) {
        hero.value.style.setProperty('--hp', hpS)
        lastHp = hpS
      }
      if (rect.bottom <= 0) return

      // reads first
      const bw = beam.value.offsetWidth
      const pw = pool.value.offsetWidth
      const ph = pool.value.offsetHeight
      const wr = wrap.value.getBoundingClientRect()
      const ww = wrap.value.offsetWidth || 1
      const S = lit.value.offsetWidth

      // beam from the source to the light, stretched to reach it
      const ox = W * 0.66
      const oy = -H * 0.18
      const dx = cx - ox
      const dy = cy - oy
      beam.value.style.transform = `translate(${ox - bw / 2}px, ${oy}px) rotate(${-Math.atan2(dx, dy)}rad) scaleY(${(Math.hypot(dx, dy) * 1.4) / H})`
      pool.value.style.transform = `translate(${cx - pw / 2}px, ${cy - ph / 2}px)`

      // the lit window over the headline, in the wrapper's own (scaled) space
      const k = wr.width / ww
      const lx = (cx - wr.left) / k - S / 2
      const ly = (cy - wr.top) / k - S / 2
      lit.value.style.transform = `translate(${lx}px, ${ly}px)`
      litText.value.style.transform = `translate(${-lx}px, ${-ly}px)`

      // the cards fly out, eased
      const e = hp * hp * (3 - 2 * hp)
      const fade = String(1 - clamp((hp - 0.55) / 0.4))
      cards.forEach((c, i) => {
        const el = cardEls[i]
        if (!el) return
        el.style.transform = `translate(${c.dx * e * W * 0.45}px, ${-e * H * 1.1 * c.sp}px) rotate(${c.r + e * c.dr}deg)`
        el.style.opacity = fade
      })
    },
    reset() {
      hero.value?.style.removeProperty('--hp')
      for (const el of [beam.value, pool.value, lit.value, litText.value, ...cardEls]) {
        if (!el) continue
        el.style.removeProperty('transform')
        el.style.removeProperty('opacity')
      }
      lastHp = ''
    },
  }
})
</script>

<style scoped>
.hero {
  --hp: 0;
  position: relative;
  height: 100vh;
  height: 100svh;
}
.stage {
  position: relative;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  isolation: isolate;
}
/* With motion on, the hero gets scroll room to exit through. The inline
   script in index.html sets .motion before first paint, so the height does
   not jump at hydration. */

/* The stage clips (it holds the moving light), so the haze must reach the
   page colour before the stage's bottom edge, or it stops in a straight line
   where the hero ends. The pools sit above the edge and the mask takes the
   last stretch down to nothing. */
.haze {
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(60% 50% at 0% 78%, rgba(61, 130, 232, 0.28), transparent 70%),
    radial-gradient(45% 45% at 104% 72%, rgba(37, 86, 179, 0.22), transparent 70%);
  -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent 98%);
  mask-image: linear-gradient(to bottom, #000 55%, transparent 98%);
}

/* ---------- the light ---------- */
.light {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: calc(1 - var(--hp) * 1.15);
}
.light-in {
  position: absolute;
  inset: 0;
}
.beam {
  position: absolute;
  left: 0;
  top: 0;
  width: 46vw;
  min-width: 280px;
  height: 100vh;
  transform-origin: 50% 0;
  filter: blur(26px);
  will-change: transform;
  /* resting pose before the loop runs: from the source towards the centre */
  transform: translate(43vw, -18vh) rotate(18deg) scaleY(0.95);
}
.cone {
  position: absolute;
  inset: 0;
  clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%);
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.9),
    rgba(255, 255, 255, 0.32) 45%,
    rgba(255, 255, 255, 0.04) 92%,
    transparent
  );
}
.glare {
  position: absolute;
  left: 66vw;
  top: -18vh;
  width: max(22vw, 160px);
  aspect-ratio: 1;
  transform: translate(-50%, -30%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.95),
    rgba(255, 255, 255, 0.25) 35%,
    transparent 70%
  );
  filter: blur(10px);
}
.pool {
  position: absolute;
  left: 0;
  top: 0;
  width: 75vw;
  height: 55vw;
  min-width: 420px;
  min-height: 320px;
  border-radius: 50%;
  will-change: transform;
  transform: translate(15vw, 12vh);
  background: radial-gradient(
    closest-side,
    rgba(255, 255, 255, 0.16),
    rgba(255, 255, 255, 0.05) 50%,
    transparent
  );
}

/* ---------- the headline ---------- */
.hl-wrap {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -53%) scale(calc(1 + var(--hp) * 0.18));
  opacity: calc(1 - var(--hp) * 1.4);
}
.hl-in {
  position: relative;
}
.hl {
  display: block;
  width: max-content;
  margin: 0;
  text-align: center;
  font-weight: 900;
  font-size: clamp(40px, 11.4vw, 214px);
  line-height: 0.85;
  letter-spacing: -0.055em;
  text-transform: uppercase;
  user-select: none;
  /* Static: lit from above right, the way the mockup rests. Readable with no
     JavaScript and with reduced motion. */
  background: radial-gradient(
    circle at 60% 20%,
    #fff 0,
    #e6e6ea 6vw,
    #7a7a82 17vw,
    #34343a 30vw,
    #1e1e22 55vw
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}
.ln {
  display: block;
}
.lit {
  display: none;
}
/* With the loop running, the headline sits in shadow and the lit window
   carries the light across it. */
.lit-text {
  position: absolute;
  left: 0;
  top: 0;
  background: linear-gradient(180deg, #fff, #e6e6ea);
  -webkit-background-clip: text;
  background-clip: text;
  will-change: transform;
}

/* ---------- the cards ---------- */
.cards {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}
.card {
  position: absolute;
  left: var(--l);
  top: var(--t);
  width: clamp(150px, 16vw, 250px);
  pointer-events: auto;
  transform: rotate(var(--r));
  will-change: transform;
}
.c1 {
  --l: 5%;
  --t: 22%;
}
.c2 {
  --l: 23%;
  --t: 63%;
}
.c3 {
  --l: 56%;
  --t: 65%;
}
.c4 {
  --l: 76%;
  --t: 31%;
}
.card-in {
  display: flex;
  flex-direction: column;
  min-height: clamp(150px, 15.5vw, 240px);
  padding: clamp(12px, 1.3vw, 18px);
  border-radius: clamp(12px, 1.1vw, 16px);
  transition:
    scale 0.5s var(--ease),
    rotate 0.5s var(--ease),
    border-color 0.5s;
}
.card-in:hover,
.card-in:focus-visible {
  scale: 1.07;
  rotate: calc(var(--r) * -1);
  border-color: rgba(125, 179, 245, 0.45);
}
.bl {
  position: relative;
  order: 1;
  padding-right: 14px;
  font-size: clamp(11.5px, 0.85vw, 13px);
  line-height: 1.4;
  color: #c6c6cc;
}
.nm {
  position: relative;
  order: 3;
  margin-top: auto;
  padding-top: 14px;
  align-self: flex-end;
  font-size: clamp(15px, 1.5vw, 23px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 0.95;
  text-align: right;
}
.ix {
  position: absolute;
  left: clamp(12px, 1.3vw, 18px);
  bottom: clamp(12px, 1.3vw, 18px);
  font-family: var(--mono);
  font-size: 10px;
  color: var(--mute);
}
.dot {
  position: absolute;
  right: clamp(10px, 1.2vw, 16px);
  top: clamp(10px, 1.2vw, 16px);
  width: 8px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--c);
  box-shadow: 0 0 14px var(--c);
}
.pin {
  position: absolute;
  top: -12px;
  left: 50%;
  width: clamp(16px, 1.6vw, 22px);
  aspect-ratio: 1;
  border-radius: 50%;
  z-index: 2;
  translate: -50% 0;
  background: radial-gradient(circle at 34% 30%, #e6f0ff 0, #8dbcf7 16%, #3d82e8 46%, #1b3f8c 100%);
  box-shadow:
    0 8px 12px rgba(0, 0, 0, 0.6),
    0 0 22px rgba(61, 130, 232, 0.55);
}

/* ---------- bottom left ---------- */
.aside {
  position: absolute;
  left: var(--pad);
  bottom: 5vh;
  opacity: calc(1 - var(--hp) * 3);
}
.aside p {
  margin: 0;
}
.who {
  font-size: clamp(15px, 1.3vw, 19px);
  font-weight: 600;
  letter-spacing: -0.01em;
}
.role {
  font-family: var(--mono);
  font-size: 11px;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-top: 6px !important;
}
.tagline {
  font-size: clamp(18px, 1.6vw, 24px);
  color: #cfcfd5;
  margin-top: 10px !important;
}

/* ---------- entrance (motion only) ----------
   The inline script marks html.motion before paint, so these start hidden
   rather than flashing in finished. html.ready (fonts loaded, or a fallback
   timeout) plays them. */
@keyframes flick {
  0% {
    opacity: 0;
  }
  12% {
    opacity: 0.7;
  }
  16% {
    opacity: 0.1;
  }
  24% {
    opacity: 0.9;
  }
  28% {
    opacity: 0.3;
  }
  40%,
  100% {
    opacity: 1;
  }
}
@keyframes hl-in {
  from {
    opacity: 0;
  }
}
@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-70px) scale(1.25);
  }
}

/* ---------- tablet ---------- */
@media (max-width: 1100px) {
  .card {
    width: clamp(150px, 19vw, 210px);
  }
  .c1 {
    --t: 18%;
  }
  .c4 {
    --l: 74%;
    --t: 24%;
  }
}

/* ---------- phone: two cards above the headline, two below ---------- */
@media (max-width: 720px) {
  .hl {
    font-size: 11.6vw;
  }
  .card {
    width: 42vw;
  }
  .card-in {
    min-height: 0;
    padding: 12px 12px 12px;
  }
  .bl {
    font-size: 11.5px;
  }
  .nm {
    font-size: 15px;
    padding-top: 10px;
  }
  .ix {
    display: none;
  }
  .c1 {
    --l: 4%;
    --t: 12%;
  }
  .c2 {
    --l: 53%;
    --t: 15%;
  }
  .c3 {
    --l: 5%;
    --t: 59%;
  }
  .c4 {
    --l: 52%;
    --t: 62%;
  }
  .aside {
    bottom: 3vh;
  }
}
</style>

<!-- Rules keyed to a class on <html> (.scenes, .motion, .ready). Unscoped,
     because Vue's scoped :global(.x) .y compiles to a bare .x; every selector
     here starts from this section's root class instead, so none can leak. -->
<style>
.motion .hero {
  height: 175vh;
}
.motion .hero .stage {
  position: sticky;
  top: 0;
}
.scenes .hero .hl:not(.lit-text) {
  background: linear-gradient(180deg, #3a3a41, #1e1e22);
  -webkit-background-clip: text;
  background-clip: text;
}
.scenes .hero .lit {
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  width: 64vw;
  aspect-ratio: 1;
  overflow: hidden;
  pointer-events: none;
  will-change: transform;
  -webkit-mask-image: radial-gradient(
    closest-side,
    #000 0,
    rgba(0, 0, 0, 0.92) 18%,
    rgba(0, 0, 0, 0.45) 55%,
    rgba(0, 0, 0, 0.12) 80%,
    transparent 100%
  );
  mask-image: radial-gradient(
    closest-side,
    #000 0,
    rgba(0, 0, 0, 0.92) 18%,
    rgba(0, 0, 0, 0.45) 55%,
    rgba(0, 0, 0, 0.12) 80%,
    transparent 100%
  );
}
.motion:not(.ready) .hero .light-in,
.motion:not(.ready) .hero .hl-in,
.motion:not(.ready) .hero .card-in {
  opacity: 0;
}
.motion.ready .hero .light-in {
  animation: flick 1.6s steps(1) both;
}
.motion.ready .hero .hl-in {
  animation: hl-in 1.4s 0.25s cubic-bezier(0.2, 0.7, 0.1, 1) both;
}
.motion.ready .hero .card-in {
  animation: drop 1s cubic-bezier(0.2, 0.9, 0.25, 1.15) both;
  animation-delay: calc(0.9s + var(--i) * 0.13s);
}
@media (max-width: 720px) {
  .motion .hero {
    height: 160vh;
  }
}
</style>
