<template>
  <!-- A case-study screenshot as a button that opens it full size. With
       `shot.crop` ([x, y, w, h] in the file's pixels) it shows only that part
       of the image: a CSS crop, so the same file serves the whole and the zoom. -->
  <button type="button" class="open" @click="$emit('open', $event.currentTarget)">
    <span class="pic" :class="{ crop: shot.crop }" :style="cropStyle">
      <img
        :src="src"
        :alt="shot.alt"
        :width="shot.width"
        :height="shot.height"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        :decoding="eager ? undefined : 'async'"
      />
    </span>
    <span class="hint" aria-hidden="true"><Maximize2 :size="16" /></span>
    <span class="sr-only">(open full size)</span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { Maximize2 } from 'lucide-vue-next'
import { workImage } from '../lib/workImages'

const props = defineProps({
  shot: { type: Object, required: true },
  eager: { type: Boolean, default: false },
})
defineEmits(['open'])

const src = computed(() => workImage(props.shot.file))

const cropStyle = computed(() => {
  const c = props.shot.crop
  if (!c) return null
  const [x, y, w, h] = c
  return {
    aspectRatio: `${w} / ${h}`,
    '--w': `${(props.shot.width / w) * 100}%`,
    '--x': `${(-x / w) * 100}%`,
    '--y': `${(-y / h) * 100}%`,
  }
})
</script>

<style scoped>
.open {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  border-radius: inherit;
  cursor: zoom-in;
}
.pic {
  display: block;
  overflow: hidden;
  border-radius: inherit;
  background: #121216;
}
.pic img {
  display: block;
  width: 100%;
  height: auto;
}
.crop {
  position: relative;
}
.crop img {
  position: absolute;
  max-width: none;
  width: var(--w);
  left: var(--x);
  top: var(--y);
}

/* A small expand mark, shown on hover and keyboard focus. */
.hint {
  position: absolute;
  right: 12px;
  top: 12px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: var(--ink);
  background: rgba(8, 8, 10, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.16);
  opacity: 0;
  transition: opacity 0.25s;
}
.open:hover .hint,
.open:focus-visible .hint {
  opacity: 1;
}
@media (hover: none) {
  .hint {
    opacity: 1;
  }
}
</style>
