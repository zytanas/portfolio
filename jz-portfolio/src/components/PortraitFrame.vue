<template>
  <figure class="portrait">
    <!-- The cut-outs are transparent and print straight onto the paper: no
         plate behind them. A red stripe block sits behind the frame,
         offset, the way the poster backs its photos. -->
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
/* The figure carries the stripe block: red diagonal stripes, offset down
   and right, peeking out from behind the print. One of the site's two
   stripe blocks (the other is the coupon's edge on the contact page). */
.portrait {
  position: relative;
  /* room for the stripe block's 14px offset, plus a gap before the caption */
  margin: 0 14px 24px 0;
}
.portrait::before {
  content: '';
  position: absolute;
  inset: 14px -14px -14px 14px;
  background: var(--stripes);
}
/* A press photo printed on the page itself. The black-and-white cut-out
   goes through the #duotone filter (charcoal shadows, red mid-tones, cream
   highlights) and multiplies into the paper, so its lights become the
   paper and it never glows. A light, fine dot screen sits over it. Hover,
   focus or a tap fades in the colour print and lifts the screen. */
.portrait-frame {
  position: relative;
  aspect-ratio: 620 / 567;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border);
  cursor: pointer;
  isolation: isolate;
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
.portrait-frame .p-bnw {
  filter: url(#duotone) contrast(1.05) brightness(0.97);
  mix-blend-mode: multiply;
}
.portrait-frame .p-color {
  opacity: 0;
}
.portrait-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at center, transparent 0.6px, var(--bg) 1.1px) 0 0 / 3px 3px;
  opacity: 0.22;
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
.portrait-frame:hover .p-bnw,
.portrait-frame:focus-visible .p-bnw,
.portrait-frame.is-on .p-bnw {
  opacity: 0;
}

/* Dark paper: multiply would sink the print into the charcoal, so the dark
   print is drawn as it is, through a filter whose highlights stop at a
   muted cream, and the colour print is toned down to match. */
html[data-mode='dark'] .portrait-frame .p-bnw {
  filter: url(#duotone-dark) contrast(1.05);
  mix-blend-mode: normal;
}
html[data-mode='dark'] .portrait-frame .p-color {
  filter: brightness(0.88) saturate(0.9);
}
</style>
