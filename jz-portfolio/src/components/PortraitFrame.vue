<template>
  <figure class="portrait">
    <!-- The cut-out is transparent and prints straight onto the paper: no
         plate behind it. A red stripe block sits behind the frame, offset,
         the way the poster backs its photos. The print is final as it is:
         a still picture, with no colour reveal and nothing to focus. -->
    <div class="portrait-frame">
      <img
        :src="bnw"
        alt="Julia Almoite"
        width="620"
        height="567"
        decoding="async"
        fetchpriority="high"
      />
    </div>
  </figure>
</template>

<script setup>
import bnw from '../assets/images/hero-avatar-bnw.webp'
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
   paper and it never glows. A light, fine dot screen sits over it. */
.portrait-frame {
  position: relative;
  aspect-ratio: 620 / 567;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border);
  isolation: isolate;
}
.portrait-frame img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 12%;
  filter: url(#duotone) contrast(1.05) brightness(0.97);
  mix-blend-mode: multiply;
}
.portrait-frame::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at center, transparent 0.6px, var(--bg) 1.1px) 0 0 / 3px 3px;
  opacity: 0.22;
}

/* Dark paper: multiply would sink the print into the charcoal, so the dark
   print is drawn as it is, through a filter whose highlights stop at a
   muted cream. */
html[data-mode='dark'] .portrait-frame img {
  filter: url(#duotone-dark) contrast(1.05);
  mix-blend-mode: normal;
}
</style>
