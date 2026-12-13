<template>
  <!-- One component, two readings of the same markup. Prerendered (and with
       JavaScript off) this is a plain newspaper, every page stacked in order
       down a scrolling document — which is what crawlers, ATS parsers and
       no-JS visitors get, and what phones get too. From 768px up, html.is-book
       turns it into a full-screen flip book. See assets/paper.css for both. -->
  <div class="paper-stage">
    <a class="skip-link" href="#contents" @click="onSkip">Skip to contents</a>

    <SectionBar
      v-model:index-open="indexOpen"
      :pages="pages"
      :current="current"
      :back="back"
      @go="open"
    />

    <main id="contents" ref="bookEl" class="book" tabindex="-1" :aria-label="title">
      <slot />
    </main>

    <!-- "Page 3, Case Studies" after every turn. -->
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SectionBar from './SectionBar.vue'
import { useFlipBook } from '../../composables/useFlipBook'
import { BOOK_OPEN, quietNav } from '../../router'

/**
 * @typedef {{ id: string, label: string }} BookPage
 */
const props = defineProps({
  /** One entry per <PaperPage> in the slot, in the same order. @type {BookPage[]} */
  pages: { type: Array, required: true },
  /** Accessible name of the book's <main>. */
  title: { type: String, default: 'Pages' },
  /** Inner routes: `{ to, label }` for the bar's way back to the paper. */
  back: { type: Object, default: null },
})

/* The book needs room for a sheet the size of a screen and a 3D turn; below
   this the paper is the stacked newspaper and scrolls like a document. */
const BOOK_QUERY = '(min-width: 768px)'

const route = useRoute()
const router = useRouter()

const bookEl = ref(null)
const indexOpen = ref(false)
const announcement = ref('')

const ids = () => props.pages.map((p) => p.id)

/* Every turn is mirrored in the URL hash, replaced rather than pushed, so a
   shared link opens on the page the reader was looking at without a history
   entry per page. Through the router rather than history.replaceState, so the
   router's idea of the current location stays true; `quietNav` tells
   scrollBehavior this navigation is a mirror, not a request to move.

   The router calls scrollBehavior after a nextTick it does not wait for, so
   the replace() promise can settle first. The flag is therefore cleared a
   macrotask later, and counted, so overlapping mirrors (a click during a
   turn) never leave a stale page-open request behind to undo the click. */
function mirror(k) {
  const page = props.pages[k]
  if (!page) return
  const hash = `#${page.id}`
  if (route.hash === hash) return
  quietNav.on++
  router
    .replace({ path: route.path, query: route.query, hash })
    .catch(() => {})
    .finally(() => {
      setTimeout(() => {
        quietNav.on = Math.max(0, quietNav.on - 1)
      }, 0)
    })
}

function onTurn(k, { instant }) {
  const page = props.pages[k]
  if (!page) return
  if (!instant) announcement.value = `Page ${k + 1}, ${page.label}`
  mirror(k)
}

const book = useFlipBook(bookEl, {
  onTurn,
  isLocked: () => indexOpen.value,
})
const { current, focusHeading } = book

let bookMq = null
const isBook = () => Boolean(bookMq?.matches)

/* ---------- stacked mode: scroll spy ----------
   The page whose body crosses the upper third of the screen is the current
   one: the bar underlines it and the hash follows it. */
let spy = null
let spyPaused = false
function startSpy() {
  const sheets = [...(bookEl.value?.querySelectorAll(':scope > .sheet') || [])]
  spy = new IntersectionObserver(
    (entries) => {
      if (spyPaused) return
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const k = sheets.indexOf(/** @type {HTMLElement} */ (e.target))
        if (k > -1 && k !== current.value) {
          current.value = k
          mirror(k)
        }
      }
    },
    { rootMargin: '-30% 0px -65% 0px' },
  )
  sheets.forEach((s) => spy.observe(s))
}
function stopSpy() {
  spy?.disconnect()
  spy = null
}

function scrollToSheet(k, smooth = true) {
  const sheet = bookEl.value?.querySelectorAll(':scope > .sheet')[k]
  if (!sheet) return
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h'))
  const top = sheet.getBoundingClientRect().top + window.scrollY - (bar || 0)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Hold the spy while the scroll runs, or it would underline every page it
  // passes on the way.
  spyPaused = true
  current.value = k
  mirror(k)
  window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  setTimeout(() => (spyPaused = false), smooth && !reduce ? 700 : 50)
  const h = sheet.querySelector('[data-page-heading]') || sheet.querySelector('h1, h2')
  h?.focus({ preventScroll: true })
}

/** Open page k, whichever way the paper is being read. */
function open(k) {
  if (isBook()) book.go(k)
  else scrollToSheet(k)
}

// PaperPage reads its position (for the folio's page number) through this.
provide('book', { pages: props.pages, go: open, current })

/* The router's scrollBehavior dispatches this when a navigation targets an
   element inside a sheet — an old #skills link, the front page's "View
   work", the browser's back button. */
function onOpen(e) {
  const k = ids().indexOf(e.detail?.id)
  if (k > -1) open(k)
}

function onSkip(e) {
  if (!isBook()) return
  e.preventDefault()
  focusHeading()
}

function enterBook(k) {
  stopSpy()
  document.documentElement.classList.add('is-book')
  // Stacked mode may have scrolled the window; the stage is fixed now, so
  // park the window at the top.
  window.scrollTo(0, 0)
  book.start(k)
}
function enterStacked(k) {
  book.detach()
  document.documentElement.classList.remove('is-book')
  if (k > 0) scrollToSheet(k, false)
  startSpy()
}
const onBookMq = () => {
  indexOpen.value = false
  const k = current.value
  if (isBook()) enterBook(k)
  else enterStacked(k)
}

onMounted(() => {
  // The hash may name a sheet or anything inside one; open the sheet.
  let k = -1
  try {
    const target = route.hash && document.getElementById(decodeURIComponent(route.hash.slice(1)))
    k = target ? ids().indexOf(target.closest('.sheet')?.id) : -1
  } catch {
    k = -1 // malformed percent-encoding
  }
  bookMq = window.matchMedia(BOOK_QUERY)
  bookMq.addEventListener('change', onBookMq)
  if (isBook()) enterBook(Math.max(k, 0))
  else {
    // The browser has already scrolled to a cold-loaded #hash in stacked mode.
    if (k > -1) current.value = k
    startSpy()
  }
  window.addEventListener(BOOK_OPEN, onOpen)
})

onBeforeUnmount(() => {
  window.removeEventListener(BOOK_OPEN, onOpen)
  bookMq?.removeEventListener('change', onBookMq)
  stopSpy()
  document.documentElement.classList.remove('is-book')
})
</script>
