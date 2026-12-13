<template>
  <!-- On a phone this is the one sheet allowed to run long, so it shows how
       far through it the reader is: a thin red bar that stays at the top
       of the sheet. -->
  <div v-if="swipe" ref="barEl" class="read-progress" aria-hidden="true"><span></span></div>
  <SectionHead title="Deep dive" :note="`${project.title} — case study`" />

  <article class="story long-read">
    <p class="kicker red">Case study</p>
    <h3 class="hed xl">{{ project.hed || project.title }}</h3>
    <p v-if="study.tagline" class="dek">{{ study.tagline }}</p>
    <p class="byline">
      By <b>{{ FULL_NAME }}</b>
      <template v-for="fact in study.roleLine || []" :key="fact"> · {{ fact }}</template>
    </p>
    <p v-if="link" class="story-links">
      <a class="head-link" :href="link.href" target="_blank" rel="noopener noreferrer"
        >Live at {{ host }}<span aria-hidden="true"> ↗</span
        ><span class="sr-only"> (opens in a new tab)</span></a
      >
    </p>

    <div class="lr-grid">
      <!-- The narrative, beat by beat, in the order projects.js gives it:
           problem, the decision, owning both ends, the supporting calls. -->
      <div class="body cols2 lr-body">
        <template v-for="(beat, i) in study.beats" :key="beat.label">
          <h4 class="subhead">{{ beat.label }}</h4>
          <p v-if="beat.kicker" class="deck-line">{{ beat.kicker }}</p>
          <p v-if="filled(beat.body)" class="noindent" :class="{ drop: i === 0 }">
            {{ beat.body }}
          </p>
          <!-- An unwritten beat shows its prompt as a visible draft. -->
          <p v-else-if="!beat.items && beat.todo" class="todo">{{ beat.todo }}</p>
          <ul v-if="beat.items" class="leadins">
            <li v-for="item in beat.items" :key="item.lead">
              <b>{{ item.lead }}.</b> {{ item.body }}
            </li>
          </ul>
        </template>
      </div>

      <aside class="lr-aside">
        <div v-if="study.meta?.length" class="factbox">
          <h4 class="factbox-head">The facts</h4>
          <dl>
            <template v-for="m in study.meta" :key="m.label">
              <dt>{{ m.label }}</dt>
              <dd v-if="filled(m.value)">{{ m.value }}</dd>
              <dd v-else class="todo">{{ m.todo || 'To be written' }}</dd>
            </template>
          </dl>
        </div>
        <PressPhoto
          class="lr-photo"
          :project="project"
          variant="panel"
          :caption="project.imageAlt"
          :href="link?.href || ''"
        />
      </aside>
    </div>

    <!-- The one line of the study that is a claim rather than a description,
         so it gets its own box. Unwritten, it is a dashed draft and never
         reads as a shipped result. -->
    <div
      v-if="project.outcome"
      class="result"
      :class="filled(project.outcome.body) ? 'tint-panel' : 'is-todo'"
    >
      <h4 class="result-head tint-panel-label">The result</h4>
      <p v-if="filled(project.outcome.body)">{{ project.outcome.body }}</p>
      <p v-else class="todo">{{ project.outcome.todo }}</p>
    </div>
  </article>
</template>

<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import SectionHead from '../components/paper/SectionHead.vue'
import PressPhoto from '../components/paper/PressPhoto.vue'
import { FULL_NAME } from '../data/site'

const props = defineProps({
  project: { type: Object, required: true },
})

const study = props.project.study
const link = props.project.links?.find((l) => l.href) ?? null
const host = link ? link.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : ''

/* The reading bar follows the book's scroll through this sheet. */
const book = inject('book', null)
const swipe = computed(() => Boolean(book?.swipe?.value))
const barEl = ref(null)
let sc = null
let sheet = null
let raf = 0
function paint() {
  raf = 0
  const fill = barEl.value?.firstElementChild
  if (!sc || !sheet || !fill) return
  const max = sheet.offsetHeight - sc.clientHeight
  const read = sc.scrollTop - sheet.offsetTop
  // Empty until there is something to scroll (and before layout).
  fill.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, read / max)) : 0})`
}
const onScroll = () => (raf ||= requestAnimationFrame(paint))
function unhook() {
  sc?.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(raf)
  raf = 0
  sc = sheet = null
}
watch(barEl, (el) => {
  unhook()
  sheet = el?.closest('.sheet') || null
  sc = el?.closest('.book') || null
  sc?.addEventListener('scroll', onScroll, { passive: true })
  paint()
})
onBeforeUnmount(unhook)

// Whitespace-only counts as unwritten.
const filled = (v) => Boolean(v && String(v).trim())
</script>

<style scoped>
.long-read .hed.xl {
  margin-top: 2px;
}
.lr-grid {
  display: grid;
  grid-template-columns: minmax(0, 2.4fr) minmax(0, 1fr);
  margin-top: 6px;
}
.lr-grid > * {
  padding: 0 20px;
  border-left: 1px solid var(--rule);
}
.lr-grid > :first-child {
  padding-left: 0;
  border-left: 0;
}
.lr-grid > :last-child {
  padding-right: 0;
}

.subhead {
  font: 700 18px/1.05 var(--font-display);
  margin: 14px 0 4px;
  break-after: avoid;
}
.subhead:first-child {
  margin-top: 0;
}
.deck-line {
  font: italic 15px/1.35 var(--font-serif) !important;
  color: var(--text-dim);
  text-align: left !important;
  margin-bottom: 6px;
  break-after: avoid;
}
.leadins {
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
}
.leadins li {
  font-size: 15px;
  line-height: 1.46;
  padding: 6px 0;
  border-top: 1px dotted var(--rule-faint);
  break-inside: avoid;
  hyphens: auto;
}
.leadins b {
  font-weight: 600;
}

.factbox {
  border: 2px solid var(--rule);
  padding: 10px 12px;
  margin-bottom: 14px;
}
.factbox-head,
.result-head {
  font: 700 12px var(--font-mono);
  letter-spacing: 0.14em;
  border-bottom: 1px solid var(--rule-faint);
  padding-bottom: 6px;
  margin-bottom: 6px;
}
.factbox dl {
  margin: 0;
}
.factbox dt {
  font: 500 10px var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin-top: 8px;
}
.factbox dd {
  margin: 1px 0 0;
  font: 700 17px/1.15 var(--font-display);
  text-transform: uppercase;
}
.lr-photo {
  margin-bottom: 10px;
}

/* The one claim in the study, in the tinted panel (paper.css): a sentence
   to read, so not on red. */
.result {
  margin-top: 18px;
  padding: 14px 18px;
}
.result.tint-panel .result-head {
  border-bottom: 0;
  padding-bottom: 0;
  margin-bottom: 6px;
}
.result p {
  font: 400 17px/1.45 var(--font-serif);
}
.result.is-todo {
  border: 1px dashed var(--rule);
  background: transparent;
  color: var(--text);
}
.result.is-todo .result-head {
  color: var(--text-faint);
}

.read-progress {
  position: sticky;
  top: 0;
  z-index: 4;
  height: 3px;
  margin: -6px calc(-1 * var(--margin-x)) 3px;
  background: var(--rule-faint);
}
.read-progress span {
  display: block;
  height: 100%;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left center;
}

@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .leadins li,
  .deck-line {
    font-size: 16px !important;
  }
}

@media (max-width: 900px) {
  .lr-grid {
    grid-template-columns: 1fr;
  }
  .lr-grid > * {
    padding: 16px 0 0;
    border-left: 0;
    border-top: 1px solid var(--rule);
    margin-top: 16px;
  }
  .lr-grid > :first-child {
    padding-top: 0;
    border-top: 0;
    margin-top: 0;
  }
}
</style>
