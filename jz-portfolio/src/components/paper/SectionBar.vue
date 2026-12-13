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
      ><img class="logo-ink" :src="logo" :alt="SITE_NAME" width="78" height="32" decoding="async"
    /></RouterLink>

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

    <!-- The phone edition: the section being read, beside the nameplate. -->
    <p v-if="sheets" class="sb-now">{{ pages[current]?.label }}</p>

    <!-- The phone edition's page dots, one per sheet, the current one red:
         the sign that the pages lie side by side. Each is a button with a
         44px-tall hit area, and together they cover the whole strip. -->
    <nav v-if="sheets" class="sb-dots" aria-label="Pages">
      <button
        v-for="(s, k) in sheets"
        :key="s.id"
        type="button"
        class="sb-dot"
        :aria-current="k === sheet ? 'page' : null"
        :aria-label="dotLabel(s, k)"
        @click="emit('sheet', k)"
      >
        <span></span>
      </button>
    </nav>

    <div class="sb-right">
      <LiveViewers class="sb-live" />
      <ThemeSwitch class="sb-theme" />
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
        <ThemeSwitch />
        <LiveViewers />
      </div>
    </div>
  </header>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import LiveViewers from '../LiveViewers.vue'
import ThemeSwitch from '../ThemeSwitch.vue'
import { SITE_NAME } from '../../data/site'
import logo from '../../assets/images/jzoa-logo.webp'

const props = defineProps({
  /** @type {{ id: string, label: string }[]} */
  pages: { type: Array, required: true },
  current: { type: Number, default: 0 },
  indexOpen: { type: Boolean, default: false },
  /** On an inner route: where "← Back to the paper" goes. */
  back: { type: Object, default: null },
  /** The phone edition's sheets, when it is on; null otherwise. */
  sheets: { type: Array, default: null },
  /** The current sheet. */
  sheet: { type: Number, default: 0 },
})
const emit = defineEmits(['go', 'sheet', 'update:indexOpen'])

const dotLabel = (s, k) =>
  `Page ${k + 1}: ${s.label}${s.parts > 1 ? `, part ${s.part + 1} of ${s.parts}` : ''}`

const route = useRoute()
const home = route.path === '/'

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
  border-bottom: 1px solid var(--rule);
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
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.sb-name img {
  display: block;
  width: auto;
  height: 32px;
  transition: opacity 0.15s var(--ease);
}
.sb-name:hover img {
  opacity: 0.7;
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
  border-right: 1px solid var(--rule);
  font: italic 600 16px var(--font-serif);
  color: var(--accent-text);
  white-space: nowrap;
}
.sb-back:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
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
/* Up to a wide desktop the section names need the room more than the
   switch needs its words: the label is hidden visually but still names the
   button. */
@media (max-width: 1499.98px) {
  .sb-right .sb-theme :deep(.label) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
@media (max-width: 1199.98px) {
  .section-bar {
    gap: 12px;
  }
  .sb-right {
    gap: 10px;
  }
}

.sb-sections,
.sb-index,
.sb-now,
.sb-dots {
  display: none;
}

.sb-index ol {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 4px solid var(--rule-strong);
}
.sb-index li a {
  display: block;
  padding: 12px 0 10px;
  border-bottom: 1px solid var(--rule-faint);
  /* RECOMMENDATIONS, the longest name, fits a 360px phone */
  font: 700 clamp(30px, 10vw, 54px) / 0.95 var(--font-display);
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
  font: italic 600 18px var(--font-serif);
  color: var(--accent-text);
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
</style>

<!-- Unscoped: these rules hinge on html.js, set by the blocking script in
     index.html, which a scoped selector cannot reach. Every selector is
     anchored on .section-bar, so nothing leaks. -->
<style>
/* ---- phone, with JavaScript: the Sections index ---- */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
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
    /* over the page dots: the menu is modal */
    z-index: 3;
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

/* ---- the phone edition (html.is-swipe) ----
   Upright: nameplate · Sections, and under the
   bar a strip of page dots. On its side the dots move into the bar, so the
   sheet keeps the height. */
html.is-swipe .section-bar {
  gap: 12px;
}
html.is-swipe .section-bar .sb-now {
  display: block;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;
  font: 700 17px/1 var(--font-display);
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
/* Upright on a phone the bar is too narrow for the page name: the dots
   under it already say where the reader is. */
@media (max-width: 767.98px) {
  html.is-swipe .section-bar .sb-now {
    display: none;
  }
}
html.is-swipe .section-bar .sb-dots {
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: var(--dots-h);
  padding: 0 var(--margin-x);
  background: var(--grain), var(--bg);
  border-bottom: 1px solid var(--rule);
}
html.is-swipe .section-bar .sb-dot {
  flex: 1 1 0;
  max-width: 36px;
  /* 44px tall, reaching 8px into the empty foot of the bar above and the
     sheet's top margin below */
  height: 44px;
  margin: calc((var(--dots-h) - 44px) / 2) 0;
  padding: 0;
  display: grid;
  place-items: center;
  position: relative;
  z-index: 1;
}
html.is-swipe .section-bar .sb-dot span {
  width: 8px;
  height: 8px;
  border: 1.5px solid var(--text-faint);
  transition:
    background 0.2s var(--ease),
    border-color 0.2s var(--ease),
    transform 0.2s var(--ease);
}
html.is-swipe .section-bar .sb-dot[aria-current='page'] span {
  background: var(--accent);
  border-color: var(--accent);
  transform: scale(1.35);
}
html.is-swipe .section-bar .sb-dot:focus-visible {
  outline-offset: -6px;
}
@media (max-height: 500px) and (pointer: coarse) {
  html.is-swipe .section-bar .sb-now {
    flex: 0 1 auto;
    text-align: left;
  }
  html.is-swipe .section-bar .sb-dots {
    position: static;
    flex: 1;
    height: 100%;
    padding: 0;
    background: none;
    border: 0;
  }
  html.is-swipe .section-bar .sb-dot {
    margin: 0;
  }
}
</style>
