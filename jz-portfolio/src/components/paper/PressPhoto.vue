<template>
  <!-- A project picture printed as a halftone. Grayscale under a dot screen
       until hovered, focused (via the story it sits in) or tapped — then the
       colour comes back. The screen is CSS (.press in assets/paper.css); the
       image itself is still the one ProjectThumb resolves from the slug. -->
  <figure class="press" :class="{ 'is-on': on }" @click="on = !on">
    <ProjectThumb :project="project" :variant="variant" />
    <figcaption v-if="caption" class="sr-only">{{ caption }}</figcaption>
  </figure>
</template>

<script setup>
import { ref } from 'vue'
import ProjectThumb from '../ProjectThumb.vue'

defineProps({
  project: { type: Object, required: true },
  variant: { type: String, default: 'card' },
  caption: { type: String, default: '' },
})

// Tap toggles the colour where hover never fires.
const on = ref(false)
</script>
