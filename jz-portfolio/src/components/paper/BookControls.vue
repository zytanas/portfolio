<template>
  <!-- The bar under the book, on the desk rather than the paper. Only shown in
       book mode (assets/paper.css): the stacked no-JS newspaper scrolls, and
       its own "In this edition" index does this job there. -->
  <nav class="book-controls" aria-label="Sections">
    <div class="bc-tabs">
      <button
        v-for="(page, k) in pages"
        :key="page.id"
        type="button"
        :aria-current="k === current ? 'page' : null"
        @click="emit('go', k)"
      >
        <em>{{ page.folio }}</em
        ><span>{{ page.label }}</span>
      </button>
    </div>

    <!-- ≤720px: the tabs collapse into this, which opens the index sheet. -->
    <button
      class="bc-index"
      type="button"
      :aria-expanded="String(indexOpen)"
      aria-controls="book-index"
      @click="setOpen(!indexOpen)"
    >
      <em>{{ pages[current]?.folio }}</em> {{ indexOpen ? 'Close' : 'Index' }}
    </button>

    <div class="bc-right">
      <LiveViewers class="bc-live" />
      <!-- Label only after mount: the server renders the day edition, and the
           blocking script may already have switched to night. -->
      <button
        class="bc-edition"
        type="button"
        title="Toggle day / night edition (T)"
        :aria-pressed="mounted ? String(mode === 'dark') : null"
        @click="toggleMode"
      >
        {{ mounted ? (mode === 'dark' ? 'Day edition' : 'Night edition') : 'Edition' }}
      </button>
      <span class="bc-count" aria-hidden="true"
        >{{ pages[current]?.folio }} / {{ pages.length }}</span
      >
      <button
        class="bc-arrow"
        type="button"
        aria-label="Previous page"
        :disabled="current === 0"
        @click="emit('prev')"
      >
        ←
      </button>
      <button
        class="bc-arrow"
        type="button"
        aria-label="Next page"
        :disabled="current === pages.length - 1"
        @click="emit('next')"
      >
        →
      </button>
    </div>

    <!-- Section index as a bottom sheet. -->
    <div
      id="book-index"
      class="bc-sheet"
      :class="{ open: indexOpen }"
      :inert="indexOpen ? null : true"
      @keydown.esc="setOpen(false)"
    >
      <p class="bc-sheet-head">In this edition</p>
      <ol>
        <li v-for="(page, k) in pages" :key="page.id">
          <button type="button" :aria-current="k === current ? 'page' : null" @click="choose(k)">
            <span>{{ page.label }}</span
            ><em>{{ page.folio }}</em>
          </button>
        </li>
      </ol>
      <InkPicker class="bc-ink" />
    </div>
  </nav>
</template>

<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import LiveViewers from '../LiveViewers.vue'
import InkPicker from '../InkPicker.vue'
import { useTheme } from '../../composables/useTheme'

defineProps({
  pages: { type: Array, required: true },
  current: { type: Number, default: 0 },
  indexOpen: { type: Boolean, default: false },
})
const emit = defineEmits(['go', 'prev', 'next', 'update:indexOpen'])

const { mode, toggleMode } = useTheme()
const mounted = ref(false)

function setOpen(v) {
  emit('update:indexOpen', v)
  if (v) nextTick(() => document.querySelector('#book-index button')?.focus())
}
function choose(k) {
  setOpen(false)
  emit('go', k)
}

/* The sheet is a phone affordance; leaving the breakpoint closes it so it is
   not left open and invisible, still holding the book's input lock. */
let mq = null
const onWide = (e) => {
  if (e.matches) setOpen(false)
}
const onKey = (e) => {
  if (e.key === 'Escape') setOpen(false)
}

onMounted(() => {
  mounted.value = true
  mq = window.matchMedia('(min-width: 721px)')
  mq.addEventListener('change', onWide)
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  mq?.removeEventListener('change', onWide)
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.book-controls {
  position: relative;
  width: min(var(--maxw), 100%);
  height: 52px;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: var(--desk-ink);
  font: 500 11px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
button {
  background: none;
  border: 0;
  cursor: pointer;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
}

.bc-tabs {
  display: flex;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.bc-tabs button {
  padding: 7px 9px;
  color: var(--desk-dim);
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}
.bc-tabs button:hover {
  color: var(--desk-ink);
}
.bc-tabs button[aria-current='page'] {
  color: var(--desk-ink);
  border-color: var(--accent);
}
.bc-tabs em,
.bc-index em {
  font-style: normal;
  color: var(--accent);
  margin-right: 5px;
}

.bc-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
}
.bc-edition {
  color: var(--desk-ink);
  padding: 6px 8px;
  border: 1px solid var(--desk-dim);
}
.bc-edition:hover {
  border-color: var(--desk-ink);
}
.bc-count {
  color: var(--desk-dim);
  font-variant-numeric: tabular-nums;
}
.bc-arrow {
  width: 32px;
  height: 32px;
  color: var(--desk-ink);
  border: 1px solid var(--desk-dim);
  font-size: 14px;
  letter-spacing: 0;
}
.bc-arrow:hover:not(:disabled) {
  border-color: var(--desk-ink);
}
.bc-arrow:disabled {
  opacity: 0.35;
  cursor: default;
}

.bc-index {
  display: none;
  color: var(--desk-ink);
  padding: 6px 8px;
  border: 1px solid var(--desk-dim);
}

/* ---- bottom sheet ---- */
.bc-sheet {
  display: none;
}

/* Eight labelled tabs need a wide desk. Below it every tab keeps its folio
   and only the current one keeps its label. */
@media (max-width: 1440px) {
  .bc-tabs button:not([aria-current='page']) span {
    display: none;
  }
}
@media (max-width: 720px) {
  .bc-tabs {
    display: none;
  }
  .bc-index {
    display: block;
  }
  .bc-count {
    display: none;
  }
  .bc-right {
    gap: 8px;
  }
  .bc-sheet {
    display: block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 100%;
    z-index: 50;
    max-height: 70vh;
    overflow-y: auto;
    padding: 14px 18px 18px;
    background: var(--grain), var(--bg);
    color: var(--text);
    border-top: 4px solid var(--border);
    box-shadow: 0 -20px 40px rgba(0, 0, 0, 0.45);
    transform: translateY(12px);
    opacity: 0;
    visibility: hidden;
    transition:
      transform 0.25s var(--ease),
      opacity 0.25s var(--ease),
      visibility 0s 0.25s;
  }
  .bc-sheet.open {
    transform: none;
    opacity: 1;
    visibility: visible;
    transition:
      transform 0.25s var(--ease),
      opacity 0.25s var(--ease);
  }
  .bc-sheet-head {
    font: 700 13px var(--font-mono);
    letter-spacing: 0.14em;
    border-bottom: 3px double var(--border);
    padding-bottom: 6px;
    margin-bottom: 4px;
  }
  .bc-sheet ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .bc-sheet li button {
    display: flex;
    width: 100%;
    align-items: baseline;
    gap: 8px;
    padding: 11px 0;
    border-bottom: 1px dotted var(--border-soft);
    font: 700 18px var(--font-display);
    letter-spacing: 0.02em;
    color: var(--text);
    text-align: left;
  }
  /* dotted leader between title and folio */
  .bc-sheet li button::after {
    content: '';
    order: 2;
    flex: 1;
    border-bottom: 1px dotted var(--text-faint);
    transform: translateY(-4px);
  }
  .bc-sheet li span {
    order: 1;
  }
  .bc-sheet li em {
    order: 3;
    font: 500 12px var(--font-mono);
    font-style: normal;
  }
  .bc-sheet li button[aria-current='page'] {
    color: var(--accent);
  }
  .bc-ink {
    margin-top: 14px;
  }
}
@media (max-width: 420px) {
  .bc-edition {
    padding: 6px;
    font-size: 10px;
  }
}
</style>
