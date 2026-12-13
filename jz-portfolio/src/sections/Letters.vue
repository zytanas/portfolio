<template>
  <!-- On a phone (`phone`) every letter prints on the one sheet, in full
       and signed, one column. -->
  <SectionHead
    title="Recommendations"
    :note="`${recommendations.length} reviews, printed in full`"
    :link="
      recommendations.length > 6
        ? { label: 'All code reviews', to: '/recommendation' }
        : null
    "
  />
  <p class="dek letters-dek">{{ LETTERS_DEK }}</p>

  <!-- Every recommendation, as written, flowing down newspaper columns. No
       letter is split across a column. The same letters are also at
       /recommendation. -->
  <div class="letters">
    <blockquote v-for="r in recommendations" :key="r.name" class="letter">
      <p class="letter-body">{{ r.quote }}</p>
      <footer class="sig">
        <span class="sig-name">{{ r.name }}</span>
        <span class="sig-role">{{ r.role }}</span>
      </footer>
    </blockquote>
  </div>
</template>

<script setup>
import SectionHead from '../components/paper/SectionHead.vue'
import { recommendations, LETTERS_DEK } from '../data/recommendations'

/* On a phone the page is set for the narrow measure. */
defineProps({ phone: { type: Boolean, default: false } })
</script>

<style scoped>
.letters-dek {
  max-width: 60ch;
  margin: 0 0 clamp(14px, 2.2vh, 26px);
}
.letters {
  columns: 3;
  column-gap: calc(var(--gutter) * 1.4);
  column-rule: 1px solid var(--rule);
}
.letter {
  break-inside: avoid;
  margin: 0 0 clamp(16px, 2.4vh, 26px);
  padding-bottom: clamp(14px, 2vh, 22px);
  border-bottom: 3px double var(--rule-strong);
}
.letter-body {
  font: 400 clamp(17px, 1.25vw, 19px) / 1.5 var(--font-serif);
  text-align: justify;
  hyphens: auto;
  -webkit-hyphens: auto;
}
.letter-body::first-letter {
  font: 700 2.6em/0.8 var(--font-display);
  color: var(--accent);
  float: left;
  padding: 5px 7px 0 0;
}
.sig {
  margin-top: 10px;
  text-align: right;
}
.sig-name {
  display: block;
  font: italic 600 18px/1.2 var(--font-serif);
}
.sig-name::before {
  content: '— ';
}
.sig-role {
  display: block;
  margin-top: 3px;
  font: 400 12px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-dim);
}

@media (max-width: 1199.98px) {
  .letters {
    columns: 2;
  }
}
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .letters {
    columns: 1;
  }
  .letter-body {
    text-align: left;
  }
  .letter:last-child {
    margin-bottom: 0;
  }
}
</style>
