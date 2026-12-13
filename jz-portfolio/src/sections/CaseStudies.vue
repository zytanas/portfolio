<template>
  <SectionHead title="Case studies" note="The colours are hiding in the case studies." />

  <div class="work-grid">
    <!-- Lead story: the project carrying the deep study. -->
    <article v-if="lead" class="story lead-story">
      <p class="kicker red">{{ lead.tech.join(' · ') }}</p>
      <h3 class="hed l">{{ lead.hed || lead.title }}</h3>
      <p class="dek">{{ lead.study?.tagline || lead.blurb || lead.description }}</p>
      <p v-if="lead.study?.roleLine" class="byline">
        <template v-for="(fact, i) in lead.study.roleLine" :key="fact"
          ><span v-if="i" aria-hidden="true"> · </span><b v-if="i === 0">{{ fact }}</b
          ><template v-else>{{ fact }}</template></template
        >
      </p>
      <div class="lead-cols">
        <figure class="lead-fig">
          <PressPhoto :project="lead" variant="card" />
          <figcaption v-if="lead.imageAlt" class="cap">{{ lead.imageAlt }}</figcaption>
        </figure>
        <div class="body">
          <p class="drop">{{ lead.description }}</p>
        </div>
      </div>
      <p class="stack-line"><b>Stack</b>{{ stackOf(lead) }}</p>
      <p class="jump">
        <template v-if="leadPage">
          The full case study:
          <RouterLink :to="{ path: '/', hash: `#${leadPage.id}` }" replace
            >{{ leadPage.folio }}, {{ leadPage.label }}</RouterLink
          >.
        </template>
        <template v-if="linkOf(lead)">
          Live at
          <a :href="linkOf(lead).href" target="_blank" rel="noopener noreferrer"
            >{{ hostOf(linkOf(lead).href) }} ↗</a
          >
        </template>
      </p>
    </article>

    <div class="sides">
      <article v-for="p in sideStories" :key="p.slug" class="story side-story">
        <p class="kicker">{{ p.tech[0] }}</p>
        <h3 class="hed m">{{ p.hed || p.title }}</h3>
        <PressPhoto class="side-fig" :project="p" variant="panel" />
        <p v-if="p.role" class="credit">{{ p.role }}</p>
        <div class="body">
          <p>{{ p.blurb || p.description }}</p>
        </div>
        <p class="stack-line"><b>Stack</b>{{ p.tech.join(' · ') }}</p>
        <a
          v-if="linkOf(p)"
          class="print-link"
          :href="linkOf(p).href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`View project: ${p.title} (opens in a new tab)`"
          >View project ↗</a
        >
        <p v-else-if="p.status" class="credit">{{ p.status }}</p>
      </article>
    </div>
  </div>

  <p class="archive">
    <RouterLink class="print-link" to="/selected-work">Full archive → /selected-work</RouterLink>
  </p>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import SectionHead from '../components/paper/SectionHead.vue'
import PressPhoto from '../components/paper/PressPhoto.vue'
import { lead, sideStories, pageById } from '../data/edition'

const leadPage = lead ? pageById(lead.slug) : null
const linkOf = (p) => p.links?.find((l) => l.href) ?? null
const hostOf = (href) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const stackOf = (p) => {
  const stack = p.study?.meta?.find((m) => m.label === 'Stack')?.value
  return stack || p.tech.join(' · ')
}
</script>

<style scoped>
.work-grid {
  display: grid;
  grid-template-columns: 1.7fr 1fr;
}
.work-grid > * {
  padding: 0 20px;
  border-left: 1px solid var(--border);
}
.work-grid > :first-child {
  padding-left: 0;
  border-left: 0;
}
.work-grid > :last-child {
  padding-right: 0;
}
.lead-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 4px;
}
.lead-fig {
  margin: 0;
}
.side-story + .side-story {
  border-top: 1px solid var(--border);
  margin-top: 16px;
  padding-top: 16px;
}
.side-story .hed {
  margin-bottom: 8px;
}
.side-fig {
  margin-bottom: 6px;
}
.side-story .body p {
  font-size: 14.5px;
}
.archive {
  margin-top: 20px;
  padding-top: 10px;
  border-top: 3px double var(--border);
  text-align: right;
}

@media (max-width: 900px) {
  .work-grid,
  .lead-cols {
    grid-template-columns: 1fr;
  }
  .work-grid > * {
    padding: 16px 0 0;
    border-left: 0;
    border-top: 1px solid var(--border);
    margin-top: 16px;
  }
  .work-grid > :first-child {
    padding-top: 0;
    border-top: 0;
    margin-top: 0;
  }
}
</style>
