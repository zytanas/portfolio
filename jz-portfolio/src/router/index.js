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
    path: '/work/vibeteams',
    name: 'case-vibeteams',
    component: () => import('../views/CaseStudyView.vue'),
  },
]

/* One scrolling page, so the browser does most of this itself.

   - Back/forward: restore where the reader was.
   - A hash on the same page (#work, #contact): the browser already scrolled
     to it natively, smoothly and respecting scroll-margin-top. Returning a
     position here would yank it a second time.
   - A hash arriving from another route (/work/vibeteams → /#work): HomeView
     scrolls to it after mount, once the scroll scenes have set the page's
     real height. Scrolling now would land on the pre-scene layout.
   - Anything else starts at the top. */
export function scrollBehavior(to, from, saved) {
  if (saved) return saved
  if (to.hash) return false
  return { top: 0 }
}
