<template>
  <div ref="bar" class="progress" aria-hidden="true"></div>
  <SiteNav />
  <main id="main">
    <HeroSection />
    <AboutSection />
    <WorkSection />
    <KindWords />
    <ContactSection />
  </main>
  <SiteFooter />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import SiteNav from '../components/SiteNav.vue'
import SiteFooter from '../components/SiteFooter.vue'
import HeroSection from '../sections/HeroSection.vue'
import AboutSection from '../sections/AboutSection.vue'
import WorkSection from '../sections/WorkSection.vue'
import KindWords from '../sections/KindWords.vue'
import ContactSection from '../sections/ContactSection.vue'
import { projects } from '../data/projects'
import { usePageMeta } from '../composables/usePageMeta'
import {
  useMotionPreference,
  useScrollScene,
  scenesOn,
  workNav,
} from '../composables/useScrollScenes'

// No `title`: the homepage carries the full site title on its own.
usePageMeta({ path: '/' })

// Follows prefers-reduced-motion and switches the scroll scenes on or off.
useMotionPreference()

/* Reading progress along the top edge. */
const bar = ref(null)
useScrollScene(() => {
  let last = ''
  const root = document.documentElement
  return {
    el: root,
    always: true,
    update({ H }) {
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, root.scrollHeight - H)))
      const s = p.toFixed(4)
      if (s === last) return
      bar.value.style.transform = `scaleX(${s})`
      last = s
    },
    reset() {
      bar.value?.style.removeProperty('transform')
      last = ''
    },
  }
})

/* Arriving with a hash (/#contact, /#work-halden): the browser scrolled to it
   in the prerendered layout, before the scenes made the hero and the Work
   track taller. Go there again in the real layout. Not on back/forward, where
   the router restores the saved position instead. */
onMounted(() => {
  const hash = window.location.hash
  if (!hash || window.history.state?.scroll) return
  let id = ''
  try {
    id = decodeURIComponent(hash.slice(1))
  } catch {
    return
  }
  requestAnimationFrame(() => {
    const m = id.match(/^work-(.+)$/)
    const index = m ? projects.findIndex((p) => p.slug === m[1]) : -1
    if (index >= 0 && scenesOn.value && workNav.goTo) return workNav.goTo(index, true)
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  })
})
</script>

<style scoped>
.progress {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  z-index: 61;
  transform-origin: 0 50%;
  transform: scaleX(0);
  background: linear-gradient(90deg, var(--blue-3), var(--blue-2));
  pointer-events: none;
}
</style>

<!-- Rules keyed to a class on <html> (.scenes, .motion, .ready). Unscoped,
     because Vue's scoped :global(.x) .y compiles to a bare .x; every selector
     here starts from this section's root class instead, so none can leak. -->
<style>
/* The progress bar only means something while the loop runs. */
html:not(.scenes) .progress {
  display: none;
}
</style>
