import { ref, onMounted, onBeforeUnmount } from 'vue'

/* The scroll scenes: one requestAnimationFrame loop for the whole page.

   Each section registers a scene: { el, update(frame), reset?(), destroy?() }.
   Every frame the loop measures each scene's element once and calls its
   `update` only while it is on screen or close to it, plus one last call as it
   leaves, so a scene that scrolled away settles in its final state and then
   costs nothing. Scenes write CSS custom properties and transforms. The CSS
   reads those to animate transform, opacity, filter and clip-path only.

   Nothing here runs during prerendering: registration and the loop start in
   onMounted, and the page is fully readable without them. The static layout is
   the default. <html class="scenes"> switches on the pinned, scroll-linked
   one, and only when motion is allowed. */

const scenes = new Set()
let raf = 0

/* True while the scroll-linked layout is on. False on the server, before
   mount, and with prefers-reduced-motion: reduce. */
export const scenesOn = ref(false)

/* Shared between sections: the Work scene publishes how to jump to a project,
   and the hero cards and the URL hash use it. */
export const workNav = { goTo: null }

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function frame(t) {
  raf = requestAnimationFrame(frame)
  const W = window.innerWidth
  const H = window.innerHeight
  for (const s of scenes) {
    if (!s.el) continue
    const rect = s.el.getBoundingClientRect()
    const near = s.always || (rect.bottom > -H * 0.25 && rect.top < H * 1.25)
    if (near || s.near) s.update({ rect, W, H, t })
    s.near = near
  }
}

function start() {
  if (!raf && scenesOn.value && scenes.size) raf = requestAnimationFrame(frame)
}
function stop() {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
}

/* Turn the scroll-linked layout on or off. Off clears every inline value a
   scene wrote, so the static layout is exactly the prerendered one. */
export function setScenes(on) {
  scenesOn.value = on
  document.documentElement.classList.toggle('scenes', on)
  if (on) {
    for (const s of scenes) s.near = true
    start()
  } else {
    stop()
    for (const s of scenes) s.reset?.()
  }
}

/* Register a scene for the lifetime of the calling component. `make` runs in
   onMounted, so it can read the DOM, and returns the scene (or nothing). */
export function useScrollScene(make) {
  let scene = null
  onMounted(() => {
    scene = make()
    if (!scene) return
    scene.near = true
    scenes.add(scene)
    start()
  })
  onBeforeUnmount(() => {
    if (scene) {
      scenes.delete(scene)
      scene.reset?.()
      scene.destroy?.()
    }
    if (!scenes.size) stop()
  })
}

/* Owned by the page (HomeView): follow prefers-reduced-motion, live, and stamp
   html.ready once the fonts are in so the hero's entrance plays on real
   glyphs. Children mount first, so their scenes are registered by the time
   this switches the loop on. */
export function useMotionPreference() {
  let mq = null
  const apply = () => {
    const reduce = mq.matches
    document.documentElement.classList.toggle('motion', !reduce)
    setScenes(!reduce)
  }
  onMounted(() => {
    mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    apply()
    mq.addEventListener('change', apply)
    const root = document.documentElement
    const ready = () => root.classList.add('ready')
    ;(document.fonts ? document.fonts.ready : Promise.resolve()).then(ready)
    setTimeout(ready, 1500)
  })
  onBeforeUnmount(() => {
    mq?.removeEventListener('change', apply)
    setScenes(false)
  })
}
