<template>
  <!-- One page of the book: the whole screen under the section bar. The
       section carries the id the old anchors used (#skills, #work …), so a
       shared link opens this page. Its class list is static on purpose:
       useFlipBook adds the turn state to it directly, and a :class binding
       here would let the renderer wipe that state. -->
  <section :id="id" class="sheet" :aria-label="label">
    <div class="face front">
      <div class="scroll">
        <article class="page">
          <slot />
          <!-- Print detail only: the page number and the section, at the
               foot. Navigation is the section bar's job. -->
          <div class="folio-gap" aria-hidden="true"></div>
          <footer v-if="number > 0" class="folio">
            <span>{{ MASTHEAD }}</span>
            <span>{{ section || label }}</span>
            <span>Page {{ number }}</span>
          </footer>
        </article>
      </div>
    </div>
    <div class="face back" aria-hidden="true"></div>
  </section>
</template>

<script setup>
import { computed, inject } from 'vue'
import { MASTHEAD } from '../../data/site'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  /** Folio text; defaults to the label. */
  section: { type: String, default: '' },
})

const book = inject('book', null)
const number = computed(() => (book?.pages.findIndex((p) => p.id === props.id) ?? -1) + 1)
</script>
