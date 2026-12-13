<template>
  <!-- The big condensed section title on a 4px rule. `data-page-heading` marks
       it as the element that takes focus when the book turns to this page. -->
  <div class="section-head" :style="{ '--longest': longest }">
    <component :is="level" data-page-heading tabindex="-1">{{ title }}</component>
    <p v-if="note">{{ note }}</p>
  </div>
  <div class="subrule"></div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  note: { type: String, default: '' },
  level: { type: String, default: 'h2' },
})

/* The longest word, so the CSS can cap the size until that word fits the
   measure (RECOMMENDATIONS on a 390px phone) instead of overflowing it. */
const longest = computed(() => Math.max(...props.title.split(/\s+/).map((w) => w.length)))
</script>
