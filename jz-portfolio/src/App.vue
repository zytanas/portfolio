<template>
  <Preloader />
  <router-view />
  <!-- The print screens every photo goes through, defined once. "duotone"
       maps an image's lightness onto the poster's three inks: shadows print
       charcoal, mid-tones red, highlights cream paper. Text in a screenshot
       keeps its light/dark contrast, so it stays readable. -->
  <svg class="print-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <filter id="duotone" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.149 0.898 0.937" />
        <feFuncG type="table" tableValues="0.149 0.255 0.906" />
        <feFuncB type="table" tableValues="0.149 0.247 0.839" />
      </feComponentTransfer>
    </filter>
  </svg>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import Preloader from './components/Preloader.vue'
import { useTheme } from './composables/useTheme'

const { toggleMode } = useTheme()

/* T switches between the day and night editions from anywhere, unless the
   reader is typing or holding a modifier. Here rather than in a header: every
   route has the shortcut, and the colophon advertises it. */
const onKeydown = (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) return
  if (document.activeElement?.isContentEditable) return
  if (e.key.toLowerCase() === 't') toggleMode()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>
