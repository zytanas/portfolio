<template>
  <!-- A project's screenshot, filling its frame. A logo (`fit: 'contain'`)
       sits centred on a panel tinted with the project's colours instead of
       being cropped as a cover image. A missing file leaves only the tint. -->
  <div
    class="shot"
    :class="{ contain: image.fit === 'contain' }"
    :style="{ '--c1': accent[0], '--c2': accent[1] }"
  >
    <img
      v-if="src"
      :src="src"
      :alt="image.alt"
      :width="image.width"
      :height="image.height"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      :style="image.focus ? { objectPosition: image.focus } : null"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

/* Files resolve by name from src/assets/images/work/, so projects.js stays
   plain data that Node scripts can import too. */
const FILES = import.meta.glob('../assets/images/work/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const BY_NAME = Object.fromEntries(
  Object.entries(FILES).map(([path, url]) => [path.split('/').pop(), url]),
)

const props = defineProps({
  image: { type: Object, required: true },
  accent: { type: Array, required: true },
  eager: { type: Boolean, default: false },
})

const src = computed(() => BY_NAME[props.image.file] || null)
</script>

<style scoped>
.shot {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(70% 90% at 15% 10%, var(--c1), transparent 60%),
    radial-gradient(70% 80% at 95% 100%, var(--c2), transparent 60%), #121216;
}
.shot img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}
.shot.contain {
  display: grid;
  place-items: center;
}
.shot.contain img {
  width: 58%;
  height: auto;
  aspect-ratio: auto;
  object-fit: contain;
  border-radius: clamp(8px, 1.2vw, 16px);
  box-shadow:
    0 30px 60px -20px rgba(0, 0, 0, 0.7),
    0 0 0 1px rgba(255, 255, 255, 0.12);
}
</style>
