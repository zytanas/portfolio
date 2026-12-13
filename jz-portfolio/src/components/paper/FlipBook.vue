<template>
  <!-- One component, two readings of the same markup. Prerendered (and with
       JavaScript off) this is a plain newspaper, every page stacked in order
       down a scrolling document — which is what crawlers, ATS parsers and
       no-JS visitors get. On mount, html.is-book turns it into the flip book.
       See assets/paper.css for both. -->
  <div class="paper-stage">
    <a class="skip-link" href="#contents" @click="onSkip">Skip to contents</a>

    <main id="contents" ref="bookEl" class="book" tabindex="-1" :aria-label="title">
      <slot />
    </main>

    <BookControls
      v-model:index-open="indexOpen"
      :pages="pages"
      :current="current"
      @go="(k) => go(k)"
      @prev="() => prev()"
      @next="() => next()"
    />

    <!-- "Page C1, Case Studies" after every turn. -->
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BookControls from './BookControls.vue'
import { useFlipBook } from '../../composables/useFlipBook'
import { BOOK_OPEN } from '../../router'

/**
 * @typedef {{ id: string, folio: string, label: string }} BookPage
 */
const props = defineProps({
  /** One entry per <PaperPage> in the slot, in the same order. @type {BookPage[]} */
  pages: { type: Array, required: true },
  /** Accessible name of the book's <main>. */
  title: { type: String, default: 'Pages' },
})

const route = useRoute()
const router = useRouter()

const bookEl = ref(null)
const indexOpen = ref(false)
const announcement = ref('')

const ids = () => props.pages.map((p) => p.id)

/* Every turn is mirrored in the URL hash, replaced rather than pushed, so a
   shared link opens on the page the reader was looking at without a history
   entry per page. Through the router rather than history.replaceState, so the
   router's idea of the current location stays true and a link to the page you
   just turned away from still navigates. */
function onTurn(k, { instant }) {
  const page = props.pages[k]
  if (!page) return
  if (!instant) announcement.value = `Page ${page.folio}, ${page.label}`
  const hash = `#${page.id}`
  if (route.hash !== hash) {
    router.replace({ path: route.path, query: route.query, hash }).catch(() => {})
  }
}

const { current, go, next, prev, start, focusHeading } = useFlipBook(bookEl, {
  onTurn,
  isLocked: () => indexOpen.value,
})

// PaperPage reads its position (for the corners) and turns pages through this.
provide('book', { pages: props.pages, go, current })

/* The router's scrollBehavior dispatches this when a navigation targets an
   element inside a sheet — an old #skills link, the hero's "View work", the
   browser's back button. */
function onOpen(e) {
  const k = ids().indexOf(e.detail?.id)
  if (k > -1) go(k)
}

function onSkip(e) {
  if (!document.documentElement.classList.contains('is-book')) return
  e.preventDefault()
  focusHeading()
}

onMounted(() => {
  const root = document.documentElement
  root.classList.add('is-book')
  // Stacked mode may have scrolled the window to a cold-loaded #hash before
  // the book took over; the stage is fixed now, so park the window at the top.
  window.scrollTo(0, 0)

  // The hash may name a sheet or anything inside one; open the sheet.
  let k = -1
  try {
    const target = route.hash && document.getElementById(decodeURIComponent(route.hash.slice(1)))
    k = target ? ids().indexOf(target.closest('.sheet')?.id) : -1
  } catch {
    k = -1 // malformed percent-encoding
  }
  start(k > -1 ? k : 0)
  window.addEventListener(BOOK_OPEN, onOpen)
})

onBeforeUnmount(() => {
  window.removeEventListener(BOOK_OPEN, onOpen)
  document.documentElement.classList.remove('is-book')
})
</script>
