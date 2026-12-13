<template>
  <!-- A project picture printed in the poster's inks: a charcoal-red-cream
       duotone under a light, fine dot screen. Hover, focus (via the story it
       sits in) or a tap fades the print away to the full-colour shot and pans
       slowly down it. The screen is CSS (.press in assets/paper.css); the
       image is the one ProjectThumb resolves from the slug.

       With a `to` or `href` the picture is also a link to the work. With a
       mouse, a click follows it. On touch, the first tap shows the colour and
       the second follows the link. It is skipped in the tab order: every
       story already has the same link, in words, under its headline. -->
  <figure
    class="press"
    :class="{ 'is-on': on }"
    @pointerdown="pointer = $event.pointerType"
    @click.capture="onClick"
  >
    <RouterLink
      v-if="to"
      class="press-link"
      :to="to"
      :replace="to.path === '/'"
      tabindex="-1"
      aria-current-value="false"
    >
      <ProjectThumb :project="project" :variant="variant" />
    </RouterLink>
    <a
      v-else-if="href"
      class="press-link"
      :href="href"
      target="_blank"
      rel="noopener noreferrer"
      tabindex="-1"
    >
      <ProjectThumb :project="project" :variant="variant" />
    </a>
    <ProjectThumb v-else :project="project" :variant="variant" />
    <figcaption v-if="caption" class="sr-only">{{ caption }}</figcaption>
  </figure>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import ProjectThumb from '../ProjectThumb.vue'

const props = defineProps({
  project: { type: Object, required: true },
  variant: { type: String, default: 'card' },
  caption: { type: String, default: '' },
  /** A route the picture opens (inside the paper). */
  to: { type: Object, default: null },
  /** An outside page the picture opens, in a new tab. */
  href: { type: String, default: '' },
})

const on = ref(false)
const pointer = ref('')

/* Capture phase, so this runs before the link's own handler: a first tap on
   touch is held back and only reveals the colour. Without a link a tap
   toggles the colour, as it always did. */
function onClick(e) {
  const linked = Boolean(props.to || props.href)
  if (!linked) {
    on.value = !on.value
    return
  }
  if (pointer.value === 'touch' && !on.value) {
    e.preventDefault()
    e.stopPropagation()
    on.value = true
  }
}
</script>
