<template>
  <Preloader />
  <router-view />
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
