<template>
  <!-- Every recommendation in full, set as letters to the editor, three to a
       page. Same book as the homepage. -->
  <FlipBook :pages="pages" title="Recommendations — letters supplement">
    <PaperPage
      v-for="(page, i) in spreads"
      :id="page.id"
      :key="page.id"
      :folio="page.folio"
      :label="page.label"
      section="Supplement · Letters"
    >
      <template v-if="i === 0">
        <p class="back">
          <RouterLink class="print-link" to="/#recommendations">← Back to F1, Letters</RouterLink>
        </p>
        <SectionHead level="h1" title="recommendations" />
        <p class="dek">
          What leaders, teammates, and mentors say about working with me — straight from LinkedIn.
        </p>
      </template>
      <SectionHead v-else title="recommendations" :note="`Continued · ${page.label}`" />

      <div class="letters">
        <blockquote v-for="r in page.items" :key="r.name" class="letter">
          <p class="letter-body">{{ r.quote }}</p>
          <footer class="sig">
            {{ r.name }}<span>{{ r.role }}</span>
          </footer>
        </blockquote>
      </div>

      <PaperColophon v-if="i === spreads.length - 1" />
    </PaperPage>
  </FlipBook>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import FlipBook from '../components/paper/FlipBook.vue'
import PaperPage from '../components/paper/PaperPage.vue'
import SectionHead from '../components/paper/SectionHead.vue'
import PaperColophon from '../components/paper/PaperColophon.vue'
import { recommendations } from '../data/recommendations'
import { usePageMeta } from '../composables/usePageMeta'

const PER_PAGE = 3

const spreads = []
for (let start = 0; start < recommendations.length; start += PER_PAGE) {
  const n = spreads.length + 1
  const slice = recommendations.slice(start, start + PER_PAGE)
  spreads.push({
    id: `letters-${n}`,
    folio: `R${n}`,
    label:
      slice.length > 1 ? `Letters ${start + 1}–${start + slice.length}` : `Letter ${start + 1}`,
    items: slice,
  })
}
const pages = spreads.map(({ id, folio, label }) => ({ id, folio, label }))

usePageMeta({
  title: 'Recommendations',
  description:
    'What leaders, teammates and mentors say about working with Julia Almoite — straight from LinkedIn.',
  path: '/recommendation',
})
</script>

<style scoped>
.back {
  margin-bottom: 14px;
}
.letters {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 8px;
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
  font: 400 16.5px/1.5 var(--font-serif);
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
