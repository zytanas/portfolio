<template>
  <!-- The archive supplement: every project, four to a page, at equal weight
       and in projects.js order. Same book as the homepage. -->
  <FlipBook :pages="pages" title="All projects — supplement" :back="BACK">
    <PaperPage
      v-for="(page, i) in spreads"
      :id="page.id"
      :key="page.id"
      :label="page.label"
      section="Supplement · All projects"
    >
      <template v-if="i === 0">
        <SectionHead
          level="h1"
          title="All projects"
          :note="`${projects.length} projects in this supplement`"
        />
        <p class="dek">
          Every project in full — client sites, product UI, and prototypes, with the stack behind
          each one.
        </p>
      </template>
      <SectionHead v-else title="All projects" :note="`Continued · ${page.label}`" />

      <div class="archive">
        <article
          v-for="entry in page.items"
          :id="entry.project.slug"
          :key="entry.project.slug"
          class="story entry"
        >
          <p class="entry-no">No. {{ entry.no }}</p>
          <p class="kicker">{{ entry.project.tech.join(' · ') }}</p>
          <h2 class="hed m">{{ entry.project.hed || entry.project.title }}</h2>
          <p v-if="linkOf(entry.project)" class="story-links">
            <a
              class="head-link"
              :href="linkOf(entry.project).href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${linkText(entry.project)}: ${entry.project.title} (opens in a new tab)`"
              >{{ linkText(entry.project) }}<span aria-hidden="true"> ↗</span></a
            >
          </p>
          <p v-else-if="entry.project.status" class="credit">{{ entry.project.status }}</p>
          <PressPhoto
            class="entry-photo"
            :project="entry.project"
            variant="card"
            :href="linkOf(entry.project)?.href || ''"
          />
          <p v-if="entry.project.role" class="credit">{{ entry.project.role }}</p>
          <div class="body">
            <p>{{ entry.project.description }}</p>
          </div>
          <p v-if="entry.project.outcome?.body?.trim()" class="result">
            <b>The result</b>{{ entry.project.outcome.body }}
          </p>
        </article>
      </div>

      <PaperColophon v-if="i === spreads.length - 1" />
    </PaperPage>
  </FlipBook>
</template>

<script setup>
import FlipBook from '../components/paper/FlipBook.vue'
import PaperPage from '../components/paper/PaperPage.vue'
import SectionHead from '../components/paper/SectionHead.vue'
import PressPhoto from '../components/paper/PressPhoto.vue'
import PaperColophon from '../components/paper/PaperColophon.vue'
import { projects } from '../data/projects'
import { usePageMeta } from '../composables/usePageMeta'

// Two rows of three on a wide screen.
const PER_PAGE = 6

const spreads = []
for (let start = 0; start < projects.length; start += PER_PAGE) {
  const n = spreads.length + 1
  const slice = projects.slice(start, start + PER_PAGE)
  spreads.push({
    id: `page-${n}`,
    label:
      slice.length > 1 ? `Projects ${start + 1}–${start + slice.length}` : `Project ${start + 1}`,
    items: slice.map((project, j) => ({ project, no: String(start + j + 1).padStart(2, '0') })),
  })
}
// What the book needs to know about each page — without the project lists.
const pages = spreads.map(({ id, label }) => ({ id, label }))
const BACK = { to: '/#work', label: 'Back to the paper' }

const linkOf = (p) => p.links?.find((l) => l.href) ?? null
const linkText = (p) => (p.type === 'figma' ? 'Open the prototype' : 'View project')

usePageMeta({
  title: 'All projects',
  description:
    'Client sites, product UI and prototypes — the full project index, with the stack behind each one.',
  path: '/selected-work',
})
</script>

<style scoped>
.archive {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 8px;
}
.entry {
  padding: 0 18px 18px;
  border-left: 1px solid var(--rule);
}
.entry:nth-child(3n + 1) {
  padding-left: 0;
  border-left: 0;
}
.entry:nth-child(3n) {
  padding-right: 0;
}
.entry:nth-child(n + 4) {
  border-top: 1px solid var(--rule);
  padding-top: 16px;
}

/* Laptop widths: three columns get too narrow, fall back to two. */
@media (max-width: 1200px) and (min-width: 901px) {
  .archive {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .entry,
  .entry:nth-child(3n + 1),
  .entry:nth-child(3n) {
    padding: 0 18px 18px;
    border-left: 1px solid var(--rule);
  }
  .entry:nth-child(odd) {
    padding-left: 0;
    border-left: 0;
  }
  .entry:nth-child(even) {
    padding-right: 0;
  }
  .entry:nth-child(n + 3) {
    border-top: 1px solid var(--rule);
    padding-top: 16px;
  }
}
.entry-no {
  font: 500 10.5px var(--font-mono);
  letter-spacing: 0.12em;
  color: var(--text-faint);
  margin-bottom: 4px;
}
.entry .hed {
  margin-bottom: 8px;
}
.entry-photo {
  margin-bottom: 6px;
}
.entry .body {
  margin: 4px 0 10px;
}
.result {
  border: 3px double var(--rule-strong);
  padding: 8px 10px;
  margin-bottom: 10px;
  font: 400 15.5px/1.42 var(--font-serif);
}
.result b {
  display: block;
  font: 700 10.5px var(--font-mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--accent-text);
  margin-bottom: 3px;
}

@media (max-width: 900px) {
  .archive {
    grid-template-columns: 1fr;
  }
  .entry,
  .entry:nth-child(odd),
  .entry:nth-child(even) {
    padding: 16px 0;
    border-left: 0;
    border-top: 1px solid var(--rule);
  }
  .entry:first-child {
    border-top: 0;
    padding-top: 0;
  }
}
</style>
