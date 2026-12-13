<template>
  <!-- The big condensed section title on a 4px rule. `data-page-heading` marks
       it as the element that takes focus when the book turns to this page. -->
  <div class="section-head">
    <component :is="level" data-page-heading tabindex="-1">{{ title }}</component>
    <p v-if="note">{{ note }}</p>
  </div>
  <div class="subrule"></div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  note: { type: String, default: '' },
  level: { type: String, default: 'h2' },
})
</script>
