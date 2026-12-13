import HomeView from '../views/HomeView.vue'

/* Routes, not a router. vite-ssg builds the router itself — once per route
   during the static build and once again in the browser — so exporting a
   pre-constructed singleton would share one history and one set of resolved
   components across every prerendered page. */
export const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/about',
    name: 'about',
    // route level code-splitting
    // this generates a separate chunk (About.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import('../views/AboutView.vue'),
  },
  {
    path: '/selected-work',
    name: 'selected-work',
    component: () => import('../views/SelectedWorkView.vue'),
  },
  {
    path: '/recommendation',
    name: 'recommendations',
    component: () => import('../views/RecommendationsView.vue'),
  },
]

/* Dispatched by scrollBehavior when a navigation targets something inside a
   book page; components/paper/FlipBook.vue listens and turns to that page. */
export const BOOK_OPEN = 'book:open'

const isBook = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('is-book')

/* Coming from an inner route (/selected-work → /#work) the target page does not
   exist yet when scrollBehavior runs — the home view has been resolved but not
   painted. Poll a few frames for it rather than scrolling to nothing. ~500ms is
   long enough for a render and short enough that a genuinely missing id fails
   fast. getElementById rather than querySelector: an id like "2024" is not a
   valid selector, and a malformed hash would throw out of querySelector. */
const waitForEl = (hash) =>
  new Promise((resolve) => {
    let id = ''
    try {
      id = decodeURIComponent(hash.slice(1))
    } catch {
      return resolve(null)
    }
    const deadline = performance.now() + 500
    const look = () => {
      const el = document.getElementById(id)
      if (el) return resolve(el)
      if (performance.now() > deadline) return resolve(null)
      requestAnimationFrame(look)
    }
    look()
  })

/* Every view is a newspaper set as a flip book, so "scroll to #work" means
   "open the page that holds #work". The window itself never scrolls in book
   mode — the pages do — so this returns false there and leaves the turning to
   the book. The old anchors (#skills, #work, #experience, #stack,
   #recommendations, #contact) are page ids, so links shared before the
   redesign still land on the right page.

   Without book mode (JavaScript is off, or not yet mounted) the newspaper is
   a plain stacked document, and the ordinary scroll-to-anchor applies. */
export async function scrollBehavior(to, from, saved) {
  if (to.hash) {
    const el = await waitForEl(to.hash)
    const sheet = el?.closest('.sheet')
    if (sheet && isBook()) {
      window.dispatchEvent(new CustomEvent(BOOK_OPEN, { detail: { id: sheet.id } }))
      return false
    }
    if (el) return { el, top: 0 }
    return { top: 0 }
  }
  if (isBook()) return false
  return saved || { top: 0 }
}

/* Legacy: only the old floating header uses this, and it goes when that does. */
const HEADER_OFFSET = 72
export function scrollToHash(hash) {
  const el = hash && document.querySelector(hash)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
  window.scrollTo({ top, behavior: 'smooth' })
}
