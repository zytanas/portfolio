<template>
  <figure class="portrait">
    <!-- The PNG-style cut-outs are transparent, so the frame carries a light
         `--plate` behind them or they would vanish into the dark page. -->
    <div
      class="portrait-frame"
      :class="{ 'is-on': on }"
      role="img"
      tabindex="0"
      aria-label="Julia Almoite — portrait, printed in black and white; hover or tap to see it in colour"
      @click="on = !on"
      @keydown.enter.prevent="on = !on"
      @keydown.space.prevent="on = !on"
    >
      <img
        class="p-bnw"
        :src="bnw"
        alt=""
        width="620"
        height="567"
        decoding="async"
        fetchpriority="high"
      />
      <img class="p-color" :src="color" alt="" width="620" height="567" decoding="async" aria-hidden="true" />
    </div>
  </figure>
</template>

<script setup>
import { ref } from 'vue'
import bnw from '../assets/images/hero-avatar-bnw.webp'
import color from '../assets/images/hero-avatar-color.webp'

// Tap and Enter/Space toggle colour where hover never fires.
const on = ref(false)
</script>

<style scoped>
.portrait {
  position: relative;
  margin: 0;
}
/* A press photo: hairline border, and a halftone dot screen (a paper-coloured
   mesh with round holes) over the black-and-white print. The colour print
   underneath comes through on hover, focus or tap, and the screen lifts. */
.portrait-frame {
  position: relative;
  aspect-ratio: 620 / 567;
  overflow: hidden;
  background: var(--plate);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease);
}
.portrait-frame img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 12%;
  transition: opacity var(--dur) var(--ease);
}
.portrait-frame .p-color {
  opacity: 0;
}
.portrait-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at center, transparent 0.85px, var(--bg) 1.45px) 0 0 / 4px 4px;
  opacity: 0.45;
  transition: opacity var(--dur) var(--ease);
}
.portrait-frame:hover::after,
.portrait-frame:focus-visible::after,
.portrait-frame.is-on::after {
  opacity: 0;
}
.portrait-frame:hover .p-color,
.portrait-frame:focus-visible .p-color,
.portrait-frame.is-on .p-color {
  opacity: 1;
}


</style>
