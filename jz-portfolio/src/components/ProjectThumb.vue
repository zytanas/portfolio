<template>
  <!-- The box reserves its space from the aspect ratio alone, so the page
       does not jump when a lazy image finally arrives. Two copies of the same
       file: the full-colour shot, and over it the printed one (duotone, see
       the #duotone filter in App.vue). PressPhoto fades the print away on
       hover, focus or tap to show the colour underneath. Same URL, so the
       browser fetches it once. -->
  <div class="thumb" :class="`thumb--${variant}`">
    <template v-if="src">
      <img
        class="thumb-img"
        :src="src"
        :alt="alt"
        loading="lazy"
        decoding="async"
        :style="project.imageFocus ? { objectPosition: project.imageFocus } : null"
        :width="WIDTHS[variant]"
        :height="Math.round((WIDTHS[variant] * 10) / 16)"
      />
      <img
        class="thumb-print"
        :src="src"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        :style="project.imageFocus ? { objectPosition: project.imageFocus } : null"
        :width="WIDTHS[variant]"
        :height="Math.round((WIDTHS[variant] * 10) / 16)"
      />
    </template>

    <!-- No artwork yet. A hatched plate keeps the grid composed instead of
         leaving a hole. Deliberately wordless, and decorative, so it stays
         out of the accessibility tree entirely. -->
    <div v-else class="thumb-fallback" aria-hidden="true"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

/* Images are resolved by convention rather than imported per project, so that
   the files can land later without a code change — and so that a missing
   file degrades to the fallback tile instead of breaking the build the way a
   static `import` of a non-existent path would.

   eager, because the set is a handful of small files and the alternative is
   a promise per card just to learn a URL. `query: '?url'` keeps Vite's hashed
   asset URL rather than inlining the bytes. */
const FILES = import.meta.glob('../assets/images/work/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

// '../assets/images/work/vibeteams.webp' -> 'vibeteams'
const BY_SLUG = Object.fromEntries(
  Object.entries(FILES).map(([path, url]) => [
    path
      .split('/')
      .pop()
      .replace(/\.\w+$/, ''),
    url,
  ]),
)

// Roughly the widest each variant is ever painted, doubled for retina. Only
// used for the intrinsic width/height attributes that stop layout shift.
const WIDTHS = { card: 720, panel: 640 }

const props = defineProps({
  project: { type: Object, required: true },
  variant: {
    type: String,
    default: 'card',
    validator: (v) => ['card', 'panel'].includes(v),
  },
})

const src = computed(() => BY_SLUG[props.project.slug] ?? null)

// The image is the content, so it gets the real description.
const alt = computed(() => props.project.imageAlt || props.project.title)
</script>

<style scoped>
/* The frame is a little shorter than the 16:10 screenshots, and both
   copies hang from its top at 116% of its height: the bottom ~14% of the
   shot is held back, with nothing cropped from the sides. PressPhoto pans
   down to it on hover. */
.thumb {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 8.6;
  background: var(--surface-2);
}
.thumb-img,
.thumb-print {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: calc(100% / 0.86);
  object-fit: cover;
  /* the crop favours the top of a screenshot, where the work usually is */
  object-position: top center;
}
.thumb-print {
  filter: url(#duotone) contrast(1.06);
}

/* ---- fallback plate ----
   A quiet diagonal hatch in the border tone. Flat enough to read as a
   deliberate surface rather than a failed <img>, and it uses the same
   token ramp as everything else, so it works in all six themes without a
   single per-theme rule. */
.thumb-fallback {
  position: absolute;
  inset: 0;
  background-color: var(--surface-2);
  background-image: repeating-linear-gradient(
    -45deg,
    var(--border-soft) 0 1px,
    transparent 1px 9px
  );
}
</style>
