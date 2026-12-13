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
import Preloader from './components/Preloader.vue'
// Imported for its side effect: the theme module reconciles <html> with
// whatever the blocking script in index.html chose, on every route.
import './composables/useTheme'
</script>
