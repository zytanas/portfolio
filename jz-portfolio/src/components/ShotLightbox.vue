<template>
  <!-- Full-size screenshot viewer. A modal <dialog>: Esc closes it natively,
       a click on the backdrop or the close button closes it, the arrow keys
       step through the shots, and focus goes back to the image that opened it. -->
  <dialog
    ref="dlg"
    class="lb"
    aria-label="Screenshot viewer"
    @click="onClick"
    @keydown="onKey"
    @close="onClose"
  >
    <button type="button" class="ctl x" aria-label="Close" @click="close">
      <X :size="20" aria-hidden="true" />
    </button>
    <figure class="fig">
      <img
        v-if="isOpen"
        :key="cur.file"
        :src="workImage(cur.file)"
        :alt="cur.alt"
        :width="cur.width"
        :height="cur.height"
      />
      <figcaption aria-live="polite">{{ index + 1 }} of {{ shots.length }}</figcaption>
    </figure>
    <button type="button" class="ctl prev" aria-label="Previous screenshot" @click="step(-1)">
      <ChevronLeft :size="22" aria-hidden="true" />
    </button>
    <button type="button" class="ctl next" aria-label="Next screenshot" @click="step(1)">
      <ChevronRight :size="22" aria-hidden="true" />
    </button>
  </dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { X, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { workImage } from '../lib/workImages'

const props = defineProps({
  shots: { type: Array, required: true },
})

const dlg = ref(null)
const index = ref(0)
const isOpen = ref(false)
const cur = computed(() => props.shots[index.value])
let opener = null

function open(i, from) {
  index.value = i
  opener = from || null
  isOpen.value = true
  document.documentElement.style.overflow = 'hidden'
  dlg.value.showModal()
}
function close() {
  dlg.value.close()
}
function step(d) {
  const n = props.shots.length
  index.value = (index.value + d + n) % n
}

// The dialog fills the screen, so a click that lands on it, not on the image or a
// control, is a click on the backdrop.
function onClick(e) {
  if (e.target === dlg.value) close()
}
function onKey(e) {
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    step(1)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    step(-1)
  }
}
function onClose() {
  isOpen.value = false
  document.documentElement.style.overflow = ''
  opener?.focus()
  opener = null
}

defineExpose({ open })
</script>

<style scoped>
.lb {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: clamp(56px, 7vh, 80px) clamp(12px, 6vw, 96px);
  border: 0;
  background: transparent;
  color: var(--ink);
  cursor: zoom-out;
}
.lb[open] {
  display: grid;
  place-items: center;
}
.lb::backdrop {
  background: rgba(5, 5, 7, 0.88);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}
.fig {
  margin: 0;
  display: grid;
  justify-items: center;
  gap: 12px;
  max-width: 100%;
  max-height: 100%;
  min-height: 0;
  cursor: default;
}
.fig img {
  display: block;
  max-width: 100%;
  max-height: calc(100vh - 2 * clamp(56px, 7vh, 80px) - 36px);
  max-height: calc(100dvh - 2 * clamp(56px, 7vh, 80px) - 36px);
  width: auto;
  height: auto;
  border-radius: 12px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.12),
    0 40px 80px -30px rgba(0, 0, 0, 0.9);
}
.fig figcaption {
  font-size: 13px;
  color: var(--mute);
  font-variant-numeric: tabular-nums;
}

.ctl {
  position: fixed;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(20, 20, 26, 0.8);
  cursor: pointer;
  transition: border-color 0.25s;
}
.ctl:hover {
  border-color: rgba(125, 179, 245, 0.6);
}
.x {
  top: 12px;
  right: 12px;
}
.prev,
.next {
  top: 50%;
  translate: 0 -50%;
}
.prev {
  left: 12px;
}
.next {
  right: 12px;
}
@media (max-width: 720px) {
  .prev,
  .next {
    top: auto;
    bottom: 10px;
    translate: none;
  }
  .prev {
    left: calc(50% - 56px);
  }
  .next {
    right: calc(50% - 56px);
  }
  .fig figcaption {
    order: -1;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .lb[open] .fig {
    animation: lb-in 0.32s var(--ease);
  }
}
@keyframes lb-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}
</style>
