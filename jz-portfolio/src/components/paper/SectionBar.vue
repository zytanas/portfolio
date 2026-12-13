<template>
  <!-- The section row under the nameplate, fixed to the top of the screen and
       outside the turning sheets, so it never flips away. Section names in
       plain words; the current one is underlined in press red.

       Every link is a real #anchor, so with JavaScript off (or before mount)
       the bar still jumps down the stacked newspaper. With JavaScript the
       click is handed to the book, which turns or scrolls to the page.

       ≥768px: nameplate · sections (scrolling sideways if they do not fit,
       with a fade on the cut edge) · readers · edition.
       <768px with JS: nameplate · "Sections", which opens a full-screen
       index. Without JS the phone keeps the scrolling row. -->
  <header class="section-bar" :class="{ 'is-open': indexOpen }">
    <RouterLink
      class="sb-name"
      :to="{ path: home ? route.path : '/', hash: home ? `#${pages[0]?.id}` : '#top' }"
      :replace="home"
      @click="onName"
      >{{ MASTHEAD }}</RouterLink
    >

    <nav class="sb-nav" aria-label="Sections">
      <RouterLink v-if="back" class="sb-back" :to="back.to">← {{ back.label }}</RouterLink>
      <div
        ref="rowEl"
        class="sb-row"
        :class="{ 'fade-l': fadeL, 'fade-r': fadeR }"
        @scroll.passive="measure"
      >
        <a
          v-for="(page, k) in pages"
          :key="page.id"
          :href="`#${page.id}`"
          :aria-current="k === current ? 'page' : null"
          @click="pick($event, k)"
          >{{ page.label }}</a
        >
      </div>
    </nav>

    <div class="sb-right">
      <LiveViewers class="sb-live" />
      <!-- Label only after mount: the server renders the day edition, and the
           blocking script may already have switched to night. -->
      <button
        class="sb-edition"
        type="button"
        title="Toggle day / night edition (T)"
        :aria-pressed="mounted ? String(mode === 'dark') : null"
        @click="toggleMode"
      >
        <span class="long">{{
          mounted ? (mode === 'dark' ? 'Day edition' : 'Night edition') : 'Edition'
        }}</span
        ><span class="short" aria-hidden="true">{{
          mounted ? (mode === 'dark' ? 'Day' : 'Night') : 'Edition'
        }}</span>
      </button>
    </div>

    <button
      class="sb-sections"
      type="button"
      :aria-expanded="String(indexOpen)"
      aria-controls="sb-index"
      @click="setOpen(!indexOpen)"
    >
      {{ indexOpen ? 'Close' : 'Sections' }}
    </button>

    <!-- The phone index: every section in big condensed type. -->
    <div
      id="sb-index"
      class="sb-index"
      :inert="indexOpen ? null : true"
      role="dialog"
      aria-modal="true"
      aria-label="Sections"
    >
      <RouterLink v-if="back" class="sb-index-back" :to="back.to" @click="setOpen(false)"
        >← {{ back.label }}</RouterLink
      >
      <ol>
        <li v-for="(page, k) in pages" :key="page.id">
          <a
            :href="`#${page.id}`"
            :aria-current="k === current ? 'page' : null"
            @click="pick($event, k)"
            >{{ page.label }}</a
          >
        </li>
      </ol>
      <div class="sb-index-foot">
        <button
          class="sb-edition"
          type="button"
          :aria-pressed="mounted ? String(mode === 'dark') : null"
          @click="toggleMode"
        >
          {{ mounted ? (mode === 'dark' ? 'Day edition' : 'Night edition') : 'Edition' }}
        </button>
        <InkPicker />
      </div>
    </div>
  </header>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import LiveViewers from '../LiveViewers.vue'
import InkPicker from '../InkPicker.vue'
import { MASTHEAD } from '../../data/site'
import { useTheme } from '../../composables/useTheme'

const props = defineProps({
  /** @type {{ id: string, label: string }[]} */
  pages: { type: Array, required: true },
  current: { type: Number, default: 0 },
  indexOpen: { type: Boolean, default: false },
  /** On an inner route: where "← Back to the paper" goes. */
  back: { type: Object, default: null },
})
const emit = defineEmits(['go', 'update:indexOpen'])

const route = useRoute()
const home = route.path === '/'
const { mode, toggleMode } = useTheme()
const mounted = ref(false)

const rowEl = ref(null)
const fadeL = ref(false)
const fadeR = ref(false)

function setOpen(v) {
  emit('update:indexOpen', v)
  if (v) nextTick(() => document.querySelector('#sb-index a')?.focus())
}

/* With JS the book does the moving. Modified clicks (new tab) are left alone. */
function pick(e, k) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return
  e.preventDefault()
  setOpen(false)
  emit('go', k)
}
function onName(e) {
  if (!home || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  setOpen(false)
  emit('go', 0)
}

/* The fade sits only on an edge that actually cuts a label off. */
function measure() {
  const el = rowEl.value
  if (!el) return
  fadeL.value = el.scrollLeft > 2
  fadeR.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

/* Keep the current section in view inside the row, without scrolling the
   page (scrollIntoView would also scroll the stacked newspaper). */
function reveal() {
  const el = rowEl.value
  const a = el?.querySelector('[aria-current="page"]')
  if (!el || !a) return
  const left = a.offsetLeft - el.offsetLeft
  if (left < el.scrollLeft + 24 || left + a.offsetWidth > el.scrollLeft + el.clientWidth - 24) {
    el.scrollTo({ left: Math.max(0, left - 48), behavior: 'smooth' })
  }
}
watch(
  () => props.current,
  () => nextTick(reveal),
)

let mq = null
const onWide = (e) => {
  if (e.matches) setOpen(false)
}
const onKey = (e) => {
  if (e.key === 'Escape' && props.indexOpen) setOpen(false)
}
let ro = null

onMounted(() => {
  mounted.value = true
  mq = window.matchMedia('(min-width: 768px)')
  mq.addEventListener('change', onWide)
  window.addEventListener('keydown', onKey)
  ro = new ResizeObserver(measure)
  if (rowEl.value) ro.observe(rowEl.value)
  measure()
  reveal()
})
onUnmounted(() => {
  mq?.removeEventListener('change', onWide)
  window.removeEventListener('keydown', onKey)
  ro?.disconnect()
})
</script>

<style scoped>
.section-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  height: var(--bar-h);
  display: flex;
  align-items: center;
  gap: clamp(12px, 2vw, 28px);
  padding: 0 var(--margin-x);
  background: var(--grain), var(--bg);
  color: var(--text);
  border-bottom: 1px solid var(--border);
  transition:
    background var(--dur) var(--ease),
    color var(--dur) var(--ease);
}
a,
button {
  color: inherit;
}
button {
  background: none;
  border: 0;
  cursor: pointer;
  font: inherit;
}

.sb-name {
  flex: none;
  font: 700 22px/1 var(--font-display);
  text-transform: uppercase;
  letter-spacing: 0.01em;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.sb-name:hover {
  color: var(--accent-text);
}

.sb-nav {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 100%;
}
.sb-back {
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px 0 0;
  margin-right: 6px;
  border-right: 1px solid var(--border);
  font: italic 16px var(--font-serif);
  white-space: nowrap;
}
.sb-back:hover {
  color: var(--accent-text);
}
.sb-row {
  flex: 1;
  min-width: 0;
  display: flex;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.sb-row::-webkit-scrollbar {
  display: none;
}
.sb-row.fade-r {
  mask-image: linear-gradient(to right, #000 calc(100% - 56px), transparent);
}
.sb-row.fade-l {
  mask-image: linear-gradient(to right, transparent, #000 56px);
}
.sb-row.fade-l.fade-r {
  mask-image: linear-gradient(
    to right,
    transparent,
    #000 56px,
    #000 calc(100% - 56px),
    transparent
  );
}
.sb-row a {
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 clamp(8px, 0.9vw, 14px);
  font: 500 15px/1 var(--font-display);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--text-dim);
  /* the red underline sits on the bar's own bottom rule */
  border-bottom: 3px solid transparent;
  margin-bottom: -1px;
  transition:
    color 0.15s var(--ease),
    border-color 0.25s var(--ease);
}
.sb-row a:hover {
  color: var(--text);
}
.sb-row a[aria-current='page'] {
  color: var(--text);
  border-bottom-color: var(--accent);
}
.sb-row a:focus-visible {
  outline-offset: -2px;
}

.sb-right {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
}
.sb-edition {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border);
  font: 500 12px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  position: relative;
}
/* 44px hit area around a 36px-tall control */
.sb-edition::before {
  content: '';
  position: absolute;
  inset: -4px 0;
}
.sb-edition:hover {
  background: var(--text);
  color: var(--bg);
}
.sb-edition .short {
  display: none;
}
/* Tablet: the section names need the room more than the button needs its
   second word. The full name stays in the accessible label. */
@media (max-width: 1199.98px) {
  .section-bar {
    gap: 12px;
  }
  .sb-right {
    gap: 10px;
  }
  .sb-right .sb-edition .long {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .sb-right .sb-edition .short {
    display: inline;
  }
  .sb-name {
    font-size: 19px;
  }
}

.sb-sections,
.sb-index {
  display: none;
}

.sb-index ol {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 4px solid var(--border);
}
.sb-index li a {
  display: block;
  padding: 12px 0 10px;
  border-bottom: 1px solid var(--border);
  font: 700 clamp(34px, 11vw, 54px) / 0.95 var(--font-display);
  text-transform: uppercase;
}
.sb-index li a[aria-current='page'] {
  color: var(--accent-text);
}
.sb-index-back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-bottom: 8px;
  font: italic 18px var(--font-serif);
}
.sb-index-foot {
  margin-top: auto;
  padding-top: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.sb-index-foot .sb-edition {
  min-height: 44px;
}
@media (max-width: 767.98px) {
  .sb-name {
    font-size: 21px;
  }
}
</style>

<!-- Unscoped: these rules hinge on html.js, set by the blocking script in
     index.html, which a scoped selector cannot reach. Every selector is
     anchored on .section-bar, so nothing leaks. -->
<style>
/* ---- phone, with JavaScript: the Sections index ---- */
@media (max-width: 767.98px) {
  html.js .section-bar .sb-nav,
  html.js .section-bar .sb-right {
    display: none;
  }
  html.js .section-bar {
    justify-content: space-between;
  }
  html.js .section-bar .sb-sections {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid var(--border);
    font: 500 13px var(--font-mono);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    position: relative;
    z-index: 2;
  }
  html.js .section-bar.is-open .sb-sections {
    background: var(--text);
    color: var(--bg);
  }
  html.js .section-bar .sb-index {
    display: flex;
    flex-direction: column;
    position: fixed;
    inset: var(--bar-h) 0 0;
    padding: 20px var(--margin-x) 28px;
    background: var(--grain), var(--bg);
    overflow-y: auto;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-8px);
    transition:
      opacity 0.22s var(--ease),
      transform 0.22s var(--ease),
      visibility 0s linear 0.22s;
  }
  html.js .section-bar.is-open .sb-index {
    opacity: 1;
    visibility: visible;
    transform: none;
    transition:
      opacity 0.22s var(--ease),
      transform 0.22s var(--ease);
  }
}
</style>
