<template>
  <section id="work" class="work" aria-labelledby="work-title">
    <div class="work-head">
      <h2 id="work-title" class="h2 rv">
        The colours are hiding in the <span class="serif">case studies.</span>
      </h2>
    </div>

    <!-- Static by default: ten projects, one under the other. With motion on
         (html.scenes) the track gives each project ~95vh of scroll while the
         stage stays pinned, and the projects play through it in turn. -->
    <div ref="track" class="track" :style="{ '--n': N }">
      <div class="stage">
        <div class="rail" role="group" aria-label="Jump to a project">
          <button
            v-for="(p, i) in projects"
            :key="p.slug"
            :ref="(el) => (railEls[i] = el)"
            type="button"
            :class="{ on: i === active }"
            :aria-current="i === active ? 'true' : null"
            @click="goTo(i)"
          >
            <span class="rail-label"
              >{{ pad(i + 1) }}<span class="rail-name">{{ ' ' + p.name }}</span></span
            >
            <span class="trk" aria-hidden="true"><i></i></span>
          </button>
        </div>

        <ol class="items">
          <li
            v-for="(p, i) in projects"
            :id="`work-${p.slug}`"
            :key="p.slug"
            :ref="(el) => (itemEls[i] = el)"
            class="item"
            :style="{ '--c1': p.accent[0], '--c2': p.accent[1] }"
          >
            <div class="glow" aria-hidden="true"></div>

            <article class="panel glass" :aria-labelledby="`work-${p.slug}-name`">
              <p class="num ln" style="--d: 0">{{ pad(i + 1) }} · {{ p.category }}</p>
              <h3 :id="`work-${p.slug}-name`" class="title ln" style="--d: 1">{{ p.name }}</h3>
              <p class="lede ln" style="--d: 2">{{ p.description }}</p>
              <dl v-if="metaRows(p).length" class="meta ln" style="--d: 3">
                <div v-for="[k, v] in metaRows(p)" :key="k">
                  <dt>{{ k }}</dt>
                  <dd>{{ v }}</dd>
                </div>
              </dl>
              <blockquote v-if="p.quote" class="quote ln" style="--d: 4">{{ p.quote }}</blockquote>
              <div class="foot ln" style="--d: 5">
                <ul class="chips" aria-label="Tags">
                  <li v-for="t in p.tags" :key="t" class="chip">{{ t }}</li>
                </ul>
                <template v-if="p.link">
                  <RouterLink v-if="isInternal(p.link.href)" :to="p.link.href" class="plink">
                    {{ p.link.label }}<ArrowRight :size="15" aria-hidden="true" />
                  </RouterLink>
                  <a
                    v-else
                    :href="p.link.href"
                    class="plink"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {{ p.link.label }}<ArrowUpRight :size="15" aria-hidden="true" />
                    <span class="sr-only">(opens in a new tab)</span>
                  </a>
                </template>
              </div>
            </article>

            <div class="frame">
              <div class="fx">
                <ProjectShot :image="p.image" :accent="p.accent" />
              </div>
            </div>
          </li>
        </ol>

        <p class="count" aria-hidden="true">
          <b>{{ pad(active + 1) }}</b
          ><span>/ {{ pad(N) }}</span
          ><span class="cname">{{ projects[active].name }}</span>
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import ProjectShot from '../components/ProjectShot.vue'
import { projects, metaRows } from '../data/projects'
import { useScrollScene, scenesOn, workNav, clamp } from '../composables/useScrollScenes'

const N = projects.length
const pad = (n) => String(n).padStart(2, '0')
const isInternal = (href) => href.startsWith('/')

const track = ref(null)
const railEls = []
const itemEls = []
const active = ref(0)

/* Scroll to project i: in the pinned sequence, the point in the track where
   it is fully revealed; in the static layout, its own anchor. */
function goTo(i, instant = false) {
  const behavior = instant ? 'instant' : 'smooth'
  if (!scenesOn.value) {
    itemEls[i]?.scrollIntoView({ behavior, block: 'start' })
    return
  }
  const H = window.innerHeight
  const el = track.value
  const top = el.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top: top + ((i + 0.45) / N) * (el.offsetHeight - H), behavior })
}

useScrollScene(() => {
  workNav.goTo = goTo
  // last written values, so a frame only touches what changed
  const last = itemEls.map(() => ({ en: '', ex: '', rv: '', act: null }))
  const lastF = railEls.map(() => '')

  const set = (el, prop, val, memo, key) => {
    if (memo[key] === val) return
    el.style.setProperty(prop, val)
    memo[key] = val
  }

  return {
    el: track.value,
    update({ rect, H }) {
      const g = (-rect.top / Math.max(1, rect.height - H)) * N
      itemEls.forEach((it, i) => {
        if (!it) return
        const tt = g - i
        const en = i === 0 ? clamp((tt + 0.7) / 0.7) : clamp((tt + 0.18) / 0.28)
        const ex = i === N - 1 ? 0 : clamp((tt - 0.84) / 0.22)
        const rv = i === 0 ? clamp((tt + 0.3) / 0.4) : clamp((tt + 0.02) / 0.34)
        const m = last[i]
        set(it, '--en', en.toFixed(3), m, 'en')
        set(it, '--ex', ex.toFixed(3), m, 'ex')
        set(it, '--rv', rv.toFixed(3), m, 'rv')
        const act = en > 0.5 && ex < 0.5
        if (act !== m.act) {
          if (act) it.dataset.act = ''
          else delete it.dataset.act
          m.act = act
        }
      })
      const gc = clamp(g, 0, N - 0.0001)
      railEls.forEach((b, i) => {
        if (!b) return
        const f = clamp(gc - i).toFixed(3)
        if (f !== lastF[i]) {
          b.style.setProperty('--f', f)
          lastF[i] = f
        }
      })
      const a = Math.floor(gc)
      if (a !== active.value) active.value = a
    },
    reset() {
      for (const it of itemEls) {
        if (!it) continue
        it.style.removeProperty('--en')
        it.style.removeProperty('--ex')
        it.style.removeProperty('--rv')
        delete it.dataset.act
      }
      for (const b of railEls) b?.style.removeProperty('--f')
      last.forEach((m) => Object.assign(m, { en: '', ex: '', rv: '', act: null }))
      lastF.fill('')
    },
    destroy() {
      if (workNav.goTo === goTo) workNav.goTo = null
    },
  }
})
</script>

<style scoped>
.work {
  position: relative;
  overflow-x: clip;
}
.work-head {
  max-width: 1440px;
  margin: 0 auto;
  padding: 10vh var(--pad) 6vh;
}
.work-head .h2 {
  max-width: 14ch;
}
.work-head .serif {
  letter-spacing: -0.03em;
  color: var(--blue-2);
}

/* ============ static layout (default, reduced motion, no JS) ============ */
.rail,
.count {
  display: none;
}
.items {
  list-style: none;
  margin: 0;
  padding: 0;
}
.item {
  --en: 1;
  --ex: 0;
  --rv: 1;
  position: relative;
  isolation: isolate;
  max-width: 1440px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.5fr);
  gap: clamp(18px, 3.5vw, 64px);
  align-items: center;
  padding: 6vh var(--pad);
}

/* ============ pinned sequence (html.scenes) ============ */

/* ---------- rail ---------- */
.rail button {
  all: unset;
  cursor: pointer;
  flex: 1;
  min-width: 0;
  min-height: 32px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--mute);
  transition: color 0.3s;
}
.rail button:focus-visible {
  outline: 2px solid var(--blue-2);
  outline-offset: 4px;
  border-radius: 4px;
}
.rail button.on,
.rail button:hover {
  color: var(--ink);
}
.rail-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.trk {
  position: relative;
  height: 2px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
}
.trk i {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--blue-3), var(--blue-2));
  transform-origin: 0 50%;
  transform: scaleX(var(--f, 0));
}
/* Names only where ten of them fit; numbers below that. The name stays
   in the button's accessible name either way. */
@media (max-width: 1299px) {
  .rail-name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
}

/* ---------- counter ---------- */
.count b {
  font-family: var(--sans);
  font-size: clamp(30px, 4vw, 58px);
  font-weight: 800;
  color: var(--ink);
  letter-spacing: -0.04em;
}
.cname {
  color: var(--ink);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

/* ---------- item ---------- */
.glow {
  position: absolute;
  right: 5%;
  top: 50%;
  width: 60vw;
  height: 60vw;
  max-height: 120vh;
  translate: 0 -50%;
  border-radius: 50%;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(closest-side, var(--c1), var(--c2) 45%, transparent 72%);
  filter: blur(60px);
  opacity: calc(var(--rv) * 0.36 * (1 - var(--ex)));
}
.ln {
  --k: clamp(0, calc(var(--rv) * 2.6 - var(--d, 0) * 0.3), 1);
  opacity: calc(var(--k) * (1 - var(--ex) * 1.6));
  transform: translateY(calc((1 - var(--k)) * 26px - var(--ex) * 26px));
}
.panel {
  border-radius: 22px;
  padding: clamp(20px, 2.4vw, 34px);
  opacity: calc(clamp(0, var(--rv) * 2.4 - 0.35, 1) - var(--ex) * 1.8);
  transform: translateY(calc((1 - clamp(0, var(--rv) * 2, 1)) * 30px));
}
.panel p,
.panel h3 {
  margin: 0;
}
.num {
  position: relative;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--blue-2);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.title {
  position: relative;
  font-size: clamp(30px, 4vw, 68px);
  font-weight: 900;
  letter-spacing: -0.05em;
  line-height: 0.95;
  margin: 10px 0 14px !important;
}
.lede {
  position: relative;
  font-size: clamp(14.5px, 1.1vw, 17px);
  color: #cdcdd3;
  line-height: 1.5;
}
.meta {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 7px 18px;
  margin: 18px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  font-size: 14px;
}
.meta div {
  display: contents;
}
.meta dt {
  font-family: var(--mono);
  color: var(--mute);
  text-transform: uppercase;
  font-size: 10.5px;
  letter-spacing: 0.08em;
  padding-top: 2px;
}
.meta dd {
  margin: 0;
}
.quote {
  position: relative;
  margin: 18px 0 0;
  border-left: 2px solid var(--blue);
  padding-left: 14px;
  font-family: var(--serif);
  font-style: italic;
  font-size: clamp(17px, 1.35vw, 22px);
  color: #e0e0e4;
  line-height: 1.28;
}
.foot {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.chip {
  font-family: var(--mono);
  font-size: 10.5px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.04);
  padding: 5px 10px;
  border-radius: 99px;
  color: #b8b8bf;
}
.plink {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid var(--blue);
  transition: color 0.3s;
}
.plink:hover {
  color: var(--blue-2);
}
.plink svg {
  transition: transform 0.3s var(--ease);
}
.plink:hover svg {
  transform: translate(2px, -1px);
}

/* the thumbnail rises in, then takes colour as the panel reveals */
.frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: clamp(12px, 1.4vw, 20px);
  overflow: hidden;
  transform: translateY(calc((1 - var(--en)) * 42vh - var(--ex) * 14vh))
    scale(calc(0.84 + var(--en) * 0.16 - var(--ex) * 0.1)) rotate(calc((1 - var(--en)) * 4deg));
  clip-path: inset(calc((1 - var(--en)) * 40%) 0 0 0 round clamp(12px, 1.4vw, 20px));
  opacity: calc(clamp(0, var(--en) * 3 - 0.3, 1) - var(--ex) * 1.2);
  box-shadow:
    0 70px 120px -30px rgba(0, 0, 0, 0.95),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}
.fx {
  position: absolute;
  inset: 0;
  transform: scale(calc(1.2 - var(--en) * 0.2));
  filter: grayscale(calc(1 - var(--rv))) contrast(calc(1.15 - var(--rv) * 0.15));
}
.frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background:
    linear-gradient(125deg, rgba(255, 255, 255, 0.14), transparent 30%),
    linear-gradient(to top, rgba(0, 0, 0, 0.25), transparent 30%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

/* ---------- tablet ---------- */
@media (max-width: 1100px) {
  .item {
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.4fr);
  }
}

/* ---------- phone: thumbnail above its panel, still pinned ---------- */
@media (max-width: 720px) {
  .item {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 5vh var(--pad);
  }
  .frame {
    order: -1;
  }
  .glow {
    width: 120vw;
    height: 120vw;
    right: -30%;
  }
  .panel {
    padding: 18px;
    border-radius: 18px;
  }
  .title {
    margin: 6px 0 8px !important;
  }
  .lede {
    font-size: 14.5px;
    line-height: 1.45;
  }
  .quote {
    font-size: 16px;
    margin-top: 12px;
  }
  .foot {
    margin-top: 12px;
  }
  /* the screenshot gives way on short screens so the panel never clips */
  .count b {
    font-size: 26px;
  }
}
</style>

<!-- Rules keyed to a class on <html> (.scenes, .motion, .ready). Unscoped,
     because Vue's scoped :global(.x) .y compiles to a bare .x; every selector
     here starts from this section's root class instead, so none can leak. -->
<style>
.scenes .work .track {
  position: relative;
  height: calc(var(--n) * 95vh + 100vh);
}
.scenes .work .stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
}
.scenes .work .item {
  position: absolute;
  inset: 0;
  max-width: none;
  padding: clamp(118px, 16vh, 156px) var(--pad) clamp(84px, 12vh, 112px);
  pointer-events: none;
}
.scenes .work .item[data-act] {
  pointer-events: auto;
}
.scenes .work .item:not([data-act]) .panel {
  visibility: hidden;
}
.scenes .work .rail {
  position: absolute;
  top: calc(var(--nav-h) + 14px);
  left: var(--pad);
  right: var(--pad);
  display: flex;
  gap: clamp(4px, 0.8vw, 10px);
  z-index: 5;
}
.scenes .work .count {
  position: absolute;
  left: var(--pad);
  bottom: 3.5vh;
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--mute);
  z-index: 5;
}
.scenes .work .frame {
  will-change: transform, clip-path;
}
@media (max-width: 1100px) {
  .scenes .work .meta {
    display: none;
  }
}
@media (max-width: 720px) {
  .scenes .work .item {
    align-content: center;
    padding: calc(var(--nav-h) + 44px) var(--pad) 64px;
  }
  .scenes .work .frame {
    width: min(100%, calc((100svh - 500px) * 1.6));
    min-width: 58%;
    justify-self: center;
  }
  .scenes .work .count {
    bottom: 18px;
  }
}
@media (max-width: 720px) and (max-height: 760px) {
  .scenes .work .quote {
    display: none;
  }
}
</style>
