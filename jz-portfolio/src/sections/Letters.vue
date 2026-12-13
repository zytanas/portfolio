<template>
  <SectionHead title="Letters to the editor" />

  <!-- The first three recommendations, opened with the text as written and
       trailing off where it runs long (teaser() in recommendations.js). The
       rest, and these in full, are at /recommendation. -->
  <div class="letters">
    <blockquote v-for="r in shown" :key="r.name" class="letter">
      <p class="letter-body">{{ teaser(r.quote) }}</p>
      <footer class="sig">
        {{ r.name }}<span>{{ r.role }}</span>
      </footer>
    </blockquote>
  </div>

  <p class="all">
    <RouterLink class="print-link" to="/recommendation"
      >Read all letters → /recommendation</RouterLink
    >
  </p>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import SectionHead from '../components/paper/SectionHead.vue'
import { recommendations, teaser } from '../data/recommendations'

const shown = recommendations.slice(0, 3)
</script>

<style scoped>
.letters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.letter {
  margin: 0;
  padding: 4px 22px 0;
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
}
.letter:first-child {
  padding-left: 0;
  border-left: 0;
}
.letter:last-child {
  padding-right: 0;
}
.letter-body {
  flex: 1;
  font: 400 17px/1.5 var(--font-serif);
  text-align: justify;
  hyphens: auto;
}
.letter-body::first-letter {
  font: 700 2.2em/0.8 var(--font-display);
  float: left;
  padding: 4px 6px 0 0;
}
.sig {
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
  font: 500 11px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: right;
}
.sig span {
  display: block;
  font-weight: 400;
  color: var(--text-dim);
  margin-top: 3px;
}
.all {
  margin-top: 22px;
  padding-top: 10px;
  border-top: 3px double var(--border);
  text-align: right;
}

@media (max-width: 900px) {
  .letters {
    grid-template-columns: 1fr;
  }
  .letter,
  .letter:first-child {
    padding: 14px 0;
    border-left: 0;
    border-bottom: 1px solid var(--border);
  }
}
</style>
