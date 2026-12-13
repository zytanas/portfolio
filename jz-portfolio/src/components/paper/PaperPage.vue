<template>
  <!-- One page of the book. The section carries the id the old anchors used
       (#skills, #work …), so a shared link opens this page. Its class list is
       static on purpose: useFlipBook adds the turn state to it directly, and a
       :class binding here would let the renderer wipe that state. -->
  <section :id="id" class="sheet" :aria-label="`${folio} · ${label}`">
    <div class="face front">
      <div class="scroll">
        <article class="page">
          <header v-if="!bare" class="folio">
            <!-- To the front page. Within the homepage that is a page turn, so
                 it replaces like one. -->
            <RouterLink
              class="nameplate"
              :to="{ path: '/', hash: '#top' }"
              :replace="route.path === '/'"
              >{{ MASTHEAD }}</RouterLink
            >
            <span>{{ section || label }}</span>
            <span>{{ folio }}</span>
          </header>
          <slot />
        </article>
      </div>
      <!-- Dog-ears. Out of the tab order: the control bar's ←/→ and the arrow
           keys already do this for keyboard users. -->
      <button
        v-if="index > 0"
        class="corner prev"
        type="button"
        tabindex="-1"
        aria-label="Turn to the previous page"
        @click="book?.go(index - 1)"
      ></button>
      <button
        v-if="index > -1 && index < count - 1"
        class="corner next"
        type="button"
        tabindex="-1"
        aria-label="Turn to the next page"
        @click="book?.go(index + 1)"
      ></button>
    </div>
    <div class="face back" aria-hidden="true"></div>
  </section>
</template>

<script setup>
import { computed, inject } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { MASTHEAD } from '../../data/site'

const props = defineProps({
  id: { type: String, required: true },
  folio: { type: String, required: true },
  label: { type: String, required: true },
  /** Folio-bar text; defaults to the label. */
  section: { type: String, default: '' },
  /** No folio bar — the front page has the masthead instead. */
  bare: { type: Boolean, default: false },
})

const route = useRoute()
const book = inject('book', null)
const count = computed(() => book?.pages.length ?? 0)
const index = computed(() => book?.pages.findIndex((p) => p.id === props.id) ?? -1)
</script>
