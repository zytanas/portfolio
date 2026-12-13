<template>
  <!-- Every recommendation in full, set as letters to the editor down
       newspaper columns. One page holds them all: split two or three to a
       page, the letters are too short to fill a broadsheet sheet. PER_PAGE
       still paginates if the list ever outgrows it. -->
  <FlipBook :pages="pages" title="Code reviews — supplement" :back="BACK">
    <PaperPage
      v-for="(page, i) in spreads"
      :id="page.id"
      :key="page.id"
      :label="page.label"
      section="Supplement · Code reviews"
    >
      <template v-if="i === 0">
        <SectionHead level="h1" title="Recommendations" />
        <p class="dek">{{ LETTERS_DEK }}</p>
      </template>
      <SectionHead v-else title="Recommendations" :note="`Continued · ${page.label}`" />

      <div class="letters">
        <blockquote v-for="r in page.items" :key="r.name" class="letter">
          <p class="letter-body">{{ r.quote }}</p>
          <footer class="sig">
            <span class="sig-name">{{ r.name }}</span>
            <span class="sig-role">{{ r.role }}</span>
          </footer>
        </blockquote>
      </div>

      <PaperColophon v-if="i === spreads.length - 1" />
    </PaperPage>
  </FlipBook>
</template>

<script setup>
import FlipBook from '../components/paper/FlipBook.vue'
import PaperPage from '../components/paper/PaperPage.vue'
import SectionHead from '../components/paper/SectionHead.vue'
import PaperColophon from '../components/paper/PaperColophon.vue'
import { recommendations, LETTERS_DEK } from '../data/recommendations'
import { usePageMeta } from '../composables/usePageMeta'

const PER_PAGE = 9

const spreads = []
for (let start = 0; start < recommendations.length; start += PER_PAGE) {
  const n = spreads.length + 1
  const slice = recommendations.slice(start, start + PER_PAGE)
  spreads.push({
    id: `letters-${n}`,
    label:
      slice.length > 1 ? `Reviews ${start + 1}–${start + slice.length}` : `Review ${start + 1}`,
    items: slice,
  })
}
const pages = spreads.map(({ id, label }) => ({ id, label }))
const BACK = { to: '/#recommendations', label: 'Back to the paper' }

usePageMeta({
  title: 'Recommendations',
  description:
    'What leaders, teammates and mentors say about working with Julia Almoite — straight from LinkedIn.',
  path: '/recommendation',
})
</script>

<style scoped>
.dek {
  max-width: 60ch;
}
.letters {
  columns: 3;
  column-gap: calc(var(--gutter) * 1.4);
  column-rule: 1px solid var(--rule);
  margin-top: clamp(10px, 2vh, 24px);
}
.letter {
  break-inside: avoid;
  margin: 0 0 clamp(18px, 2.6vh, 30px);
}
.letter-body {
  font: 400 clamp(18px, 1.45vw, 22px) / 1.5 var(--font-serif);
  text-align: justify;
  hyphens: auto;
  -webkit-hyphens: auto;
}
.letter-body::first-letter {
  font: 700 3em/0.8 var(--font-display);
  float: left;
  padding: 6px 10px 0 0;
}
.sig {
  margin-top: 18px;
  padding-top: 12px;
  border-top: 3px double var(--rule-strong);
  text-align: right;
}
.sig-name {
  display: block;
  font: italic 600 clamp(19px, 1.5vw, 24px) / 1.2 var(--font-serif);
}
.sig-name::before {
  content: '— ';
}
.sig-role {
  display: block;
  margin-top: 4px;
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
}
</style>
