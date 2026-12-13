<template>
  <!-- One component, three readings of the same markup. Prerendered (and with
       JavaScript off) this is a plain newspaper, every page stacked in order
       down a scrolling document, which is what crawlers, ATS parsers and
       no-JS visitors get. After mount:
       - from 768px up, html.is-book turns it into a full-screen flip book;
       - on a phone (and a phone on its side), html.is-swipe turns it into a
         row of full-screen sheets you swipe through, each scrolling on its
         own. The slot is told (`swipe`) so it can set the phone's sheets,
         which split the longest pages in two or three.
       See assets/paper.css for all three. -->
  <div class="paper-stage">
    <a class="skip-link" href="#contents" @click="onSkip">Skip to contents</a>

    <SectionBar
      v-model:index-open="indexOpen"
      :pages="pages"
      :current="pageIndex"
      :back="back"
      :sheets="swipe ? sheetList : null"
      :sheet="swipeBook.current.value"
      @go="openPage"
      @sheet="openSheet"
    />

    <main id="contents" ref="bookEl" class="book" tabindex="-1" :aria-label="title">
      <slot :swipe="swipe" />
    </main>

    <!-- The phone edition, first visit of a session only: a quiet word that
         the next page is a swipe up. It leaves on the first turn or after four
         seconds. With reduced motion it is the same words, without the fade
         or the nudging arrow. -->
    <p v-if="hint" class="swipe-hint" :class="{ gone: hintGone }" aria-hidden="true">
      Swipe up for the next page <span>↑</span>
    </p>

    <!-- "Page 3 of 14, What I Build" after every turn. -->
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SectionBar from './SectionBar.vue'
import { useFlipBook } from '../../composables/useFlipBook'
import { useSwipeBook } from '../../composables/useSwipeBook'
import { BOOK_OPEN, quietNav } from '../../router'

/**
 * @typedef {{ id: string, label: string }} BookPage
 * @typedef {{ id: string, label: string, page: string, part: number, parts: number }} PhoneSheet
 */
const props = defineProps({
  /** One entry per <PaperPage> in the slot, in the same order. @type {BookPage[]} */
  pages: { type: Array, required: true },
  /** The phone's sheets, in order; defaults to one sheet per page. @type {PhoneSheet[]} */
  sheets: { type: Array, default: null },
  /** Accessible name of the book's <main>. */
  title: { type: String, default: 'Pages' },
  /** Inner routes: `{ to, label }` for the bar's way back to the paper. */
  back: { type: Object, default: null },
})

/* A phone, upright or on its side. A phone on its side is wider than 768px
   but far too short for the 3D book, so it keeps the swipe edition; a
   tablet (taller than 500px) and anything with a mouse never match. */
const SWIPE_QUERY = '(max-width: 767.98px), (max-height: 500px) and (pointer: coarse)'

const route = useRoute()
const router = useRouter()

const bookEl = ref(null)
const indexOpen = ref(false)
const announcement = ref('')

/** @type {import('vue').Ref<'stacked'|'book'|'swipe'>} */
const mode = ref('stacked')
const swipe = computed(() => mode.value === 'swipe')

/** @type {import('vue').ComputedRef<PhoneSheet[]>} */
const sheetList = computed(
  () =>
    props.sheets ||
    props.pages.map((p) => ({ id: p.id, label: p.label, page: p.id, part: 0, parts: 1 })),
)

/* Every turn is mirrored in the URL hash, replaced rather than pushed, so a
   shared link opens on the page the reader was looking at without a history
   entry per page. Through the router rather than history.replaceState, so the
   router's idea of the current location stays true; `quietNav` tells
   scrollBehavior this navigation is a mirror, not a request to move.

   The router calls scrollBehavior after a nextTick it does not wait for, so
   the replace() promise can settle first. The flag is therefore cleared a
   macrotask later, and counted, so overlapping mirrors (a click during a
   turn) never leave a stale page-open request behind to undo the click. */
function mirror(id) {
  if (!id) return
  const hash = `#${id}`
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

/* ---------- the desktop book ---------- */
function onTurn(k, { instant }) {
  const page = props.pages[k]
  if (!page) return
  if (!instant) announcement.value = `Page ${k + 1}, ${page.label}`
  mirror(page.id)
}

const book = useFlipBook(bookEl, {
  onTurn,
  isLocked: () => indexOpen.value,
})
const { current } = book

/* ---------- the phone's swipe book ---------- */
function onSheet(k, { source }) {
  const s = sheetList.value[k]
  if (!s) return
  if (source !== 'start') dismissHint()
  if (source !== 'start') {
    const part = s.parts > 1 ? `, part ${s.part + 1} of ${s.parts}` : ''
    announcement.value = `Page ${k + 1} of ${sheetList.value.length}, ${s.label}${part}`
  }
  // A plain load on the front page keeps its bare URL, as the book does.
  if (source === 'start' && !route.hash) return
  mirror(s.id)
}

const swipeBook = useSwipeBook(bookEl, {
  onChange: onSheet,
  isLocked: () => indexOpen.value,
})

/* The page the section bar marks: in the book and the stacked paper the
   current page; on a phone, the page the current sheet belongs to. */
const pageIndex = computed(() => {
  if (!swipe.value) return current.value
  const s = sheetList.value[swipeBook.current.value]
  return Math.max(
    0,
    props.pages.findIndex((p) => p.id === s?.page),
  )
})

/* ---------- the stacked paper: scroll spy ----------
   With JavaScript this is only the fallback for a phone browser without
   scroll snapping. The page whose body crosses the upper third of the screen
   is the current one: the bar underlines it and the hash follows it. */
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
          mirror(props.pages[k]?.id)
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
  mirror(props.pages[k]?.id)
  window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  setTimeout(() => (spyPaused = false), smooth && !reduce ? 700 : 50)
  const h = sheet.querySelector('[data-page-heading]') || sheet.querySelector('h1, h2')
  h?.focus({ preventScroll: true })
}

/* ---------- where an id points ----------
   An id may name a page (#work), a phone sheet (#skills-systems) or
   anything inside a sheet. Whatever the mode, it resolves to both the page
   and the phone sheet that hold it, so a phone sheet's link opens its page
   on a desktop and a page's link opens its first sheet on a phone. */
function resolve(id) {
  if (!id) return { page: -1, sheet: -1 }
  let sid = id
  const el = document.getElementById(id)
  if (el) sid = el.closest('.sheet')?.id || id
  // The phone once split long pages into extra sheets (#skills-systems,
  // #work-2, #recommendations-2); a link to one opens its page.
  if (!el && !sheetList.value.some((s) => s.id === sid)) {
    const owner = props.pages.find((p) => sid.startsWith(`${p.id}-`))
    if (owner) sid = owner.id
  }
  const sheet = sheetList.value.findIndex((s) => s.id === sid)
  const pageId = sheet > -1 ? sheetList.value[sheet].page : sid
  return { page: props.pages.findIndex((p) => p.id === pageId), sheet }
}
function hashTarget() {
  try {
    return resolve(route.hash ? decodeURIComponent(route.hash.slice(1)) : '')
  } catch {
    return { page: -1, sheet: -1 } // malformed percent-encoding
  }
}
const firstSheetOf = (pageK) => sheetList.value.findIndex((s) => s.page === props.pages[pageK]?.id)

/** Open page k (a section), whichever way the paper is being read. */
function openPage(k) {
  if (mode.value === 'book') book.go(k)
  else if (mode.value === 'swipe') swipeBook.go(Math.max(0, firstSheetOf(k)))
  else scrollToSheet(k)
}
/** Open phone sheet k (the page dots). */
function openSheet(k) {
  if (mode.value === 'swipe') swipeBook.go(k)
}

/* PaperPage reads its position (for the folio's page number) through this:
   on a phone it counts sheets, elsewhere pages. */
provide('book', {
  list: computed(() => (swipe.value ? sheetList.value : props.pages)),
  swipe,
  go: openPage,
  current: pageIndex,
})

/* The router's scrollBehavior dispatches this when a navigation targets an
   element inside a sheet: an old #skills link, the front page's "View
   work", the browser's back button. */
function onOpen(e) {
  const at = resolve(e.detail?.id)
  if (mode.value === 'swipe' && at.sheet > -1) swipeBook.go(at.sheet)
  else if (at.page > -1) openPage(at.page)
}

function onSkip(e) {
  if (mode.value === 'stacked') return
  e.preventDefault()
  if (mode.value === 'book') book.focusHeading()
  else swipeBook.focusHeading()
}

/* ---------- the first-visit hint ---------- */
const HINT_KEY = 'jz:swipe-hint'
const HINT_FOR = 4000
const hint = ref(false)
const hintGone = ref(false)
let hintTimer = 0
function offerHint() {
  try {
    if (sessionStorage.getItem(HINT_KEY)) return
  } catch {
    return
  }
  let tries = 0
  const show = () => {
    // only once the intro overlay has gone, and only on the front page
    if (document.getElementById('jz-preloader') && tries++ < 40) {
      hintTimer = window.setTimeout(show, 150)
      return
    }
    if (mode.value !== 'swipe' || swipeBook.current.value !== 0) return
    try {
      sessionStorage.setItem(HINT_KEY, '1')
    } catch {
      /* private mode: it may show again, which is harmless */
    }
    hint.value = true
    hintTimer = window.setTimeout(dismissHint, HINT_FOR)
  }
  show()
}
function dismissHint() {
  clearTimeout(hintTimer)
  if (!hint.value || hintGone.value) return
  hintGone.value = true
  hintTimer = window.setTimeout(() => (hint.value = false), 450)
}

/* ---------- switching modes ---------- */
const root = () => document.documentElement
const wantMode = () => {
  if (!swipeMq?.matches) return 'book'
  // Without scroll snapping the swipe book could stop between sheets; such a
  // browser keeps the stacked paper.
  return CSS.supports?.('scroll-snap-type', 'x mandatory') ? 'swipe' : 'stacked'
}

/* Where the reader is, as a page and a phone sheet. */
function whereNow() {
  if (mode.value === 'swipe') {
    const sheet = swipeBook.current.value
    return { page: pageIndex.value, sheet }
  }
  const page = current.value
  return { page, sheet: Math.max(0, firstSheetOf(page)) }
}

let switching = Promise.resolve()
function setMode(next, at) {
  switching = switching.then(async () => {
    if (next === mode.value) return
    if (mode.value === 'book') {
      book.detach()
      root().classList.remove('is-book')
    } else if (mode.value === 'swipe') {
      swipeBook.detach()
      dismissHint()
      root().classList.remove('is-swipe')
    } else stopSpy()

    mode.value = next
    // The slot sets the sheets for the new mode first.
    await nextTick()

    if (next === 'book') {
      root().classList.add('is-book')
      // The stage is fixed now; park the window at the top.
      window.scrollTo(0, 0)
      book.start(Math.max(at.page, 0))
    } else if (next === 'swipe') {
      root().classList.add('is-swipe')
      window.scrollTo(0, 0)
      // The sheets' widths come from the class just added.
      await nextTick()
      swipeBook.start(Math.max(at.sheet, 0))
      offerHint()
    } else {
      if (at.page > 0) scrollToSheet(at.page, false)
      startSpy()
    }
  })
  return switching
}

let swipeMq = null
const onMq = () => {
  indexOpen.value = false
  setMode(wantMode(), whereNow())
}

onMounted(async () => {
  swipeMq = window.matchMedia(SWIPE_QUERY)
  swipeMq.addEventListener('change', onMq)
  const next = wantMode()
  if (next === 'stacked') {
    // The browser has already scrolled to a cold-loaded #hash.
    const at = hashTarget()
    if (at.page > -1) current.value = at.page
    startSpy()
  } else {
    // A phone sheet's id (#skills-systems) only exists once the phone's
    // sheets are set, so the hash is resolved against the sheet list.
    await setMode(next, hashTarget())
  }
  window.addEventListener(BOOK_OPEN, onOpen)
})

onBeforeUnmount(() => {
  window.removeEventListener(BOOK_OPEN, onOpen)
  swipeMq?.removeEventListener('change', onMq)
  stopSpy()
  clearTimeout(hintTimer)
  root().classList.remove('is-book', 'is-swipe')
})
</script>
