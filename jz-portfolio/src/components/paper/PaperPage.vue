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
            <img
              class="logo-ink folio-logo"
              :src="logo"
              :alt="SITE_NAME"
              width="39"
              height="16"
              decoding="async"
            />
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
import { SITE_NAME } from '../../data/site'
import logo from '../../assets/images/jzoa-logo.webp'

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  /** Folio text; defaults to the label. */
  section: { type: String, default: '' },
  /** On a phone, which of its page's sheets this is, and how many it has. */
  part: { type: Number, default: 0 },
  parts: { type: Number, default: 1 },
})

const book = inject('book', null)
const number = computed(() => (book?.list.value.findIndex((p) => p.id === props.id) ?? -1) + 1)
</script>
