<template>
  <!-- The big condensed section title on a heavy rule. `data-page-heading`
       marks it as the element that takes focus when the book turns to this
       page. The page's "go somewhere" link sits on the right of the title,
       where it is seen on arrival rather than below the fold; on a phone it
       sits right under the title. -->
  <div class="section-head" :style="{ '--longest': longest }">
    <component :is="level" data-page-heading tabindex="-1">{{ title }}</component>
    <div v-if="note || link" class="sh-side">
      <p v-if="note">{{ note }}</p>
      <template v-if="link">
        <a
          v-if="link.href"
          class="head-link"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          >{{ link.label }}<span aria-hidden="true"> ↗</span
          ><span class="sr-only"> (opens in a new tab)</span></a
        >
        <RouterLink v-else class="head-link" :to="link.to"
          >{{ link.label }}<span aria-hidden="true"> →</span></RouterLink
        >
      </template>
    </div>
  </div>
  <div class="subrule"></div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  title: { type: String, required: true },
  note: { type: String, default: '' },
  level: { type: String, default: 'h2' },
  /** `{ label, to }` for a route, or `{ label, href }` for an outside page. */
  link: { type: Object, default: null },
})

/* The longest word, so the CSS can cap the size until that word fits the
   measure (RECOMMENDATIONS on a 390px phone) instead of overflowing it. */
const longest = computed(() => Math.max(...props.title.split(/\s+/).map((w) => w.length)))
</script>
