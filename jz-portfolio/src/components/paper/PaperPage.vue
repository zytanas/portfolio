<template>
  <!-- One page of the book: the whole screen under the section bar. The
       section carries the id the old anchors used (#skills, #work …), so a
       shared link opens this page. Its class list is static on purpose:
       useFlipBook adds the turn state to it directly, and a :class binding
       here would let the renderer wipe that state. -->
  <section :id="id" class="sheet" :aria-label="name">
    <div class="face front">
      <div class="scroll">
        <article class="page">
          <!-- The phone's folio strip: every sheet is a printed page, so it
               carries the paper's name and its section at the top, the way
               an inside page does. Not on the front page, whose nameplate
               is the masthead itself. Phone only, and only after mount; hidden
               upright (<768px), where the section bar already says it. -->
          <header v-if="swipe && number > 1" class="folio-strip" aria-hidden="true">
            <img class="logo-ink" :src="logo" alt="" width="39" height="16" decoding="async" />
            <span
              >{{ section || label
              }}<template v-if="parts > 1"> · {{ part + 1 }}/{{ parts }}</template></span
            >
          </header>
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
            <span
              >Page {{ number }}<template v-if="swipe"> of {{ total }}</template></span
            >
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
const swipe = computed(() => Boolean(book?.swipe?.value))
const total = computed(() => book?.list.value.length ?? 0)
/* "What I Build, 2 of 3" when a page is split across sheets. */
const name = computed(() =>
  props.parts > 1 ? `${props.label}, ${props.part + 1} of ${props.parts}` : props.label,
)
const number = computed(() => (book?.list.value.findIndex((p) => p.id === props.id) ?? -1) + 1)
</script>
