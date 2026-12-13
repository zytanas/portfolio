<template>
  <!-- On a phone the stories are set two a sheet (`part`, data/edition.js →
       WORK_PARTS); the title and the "All projects" link print on the
       first. -->
  <SectionHead
    v-if="part < 1"
    title="Projects"
    note="The colours are hiding in the case studies."
    :link="{ label: 'All projects', to: '/selected-work' }"
  />

  <div class="work-grid" :class="{ single: part > -1 }">
    <!-- Lead story: the project carrying the deep study, with the biggest
         picture on the page. -->
    <article v-if="lead && showLead" class="story lead-story">
      <p class="kicker red">{{ lead.tech.join(' · ') }}</p>
      <h3 class="hed xl">{{ lead.hed || lead.title }}</h3>
      <p class="dek">{{ lead.study?.tagline || lead.blurb }}</p>
      <p v-if="lead.study?.roleLine" class="byline">
        <template v-for="(fact, i) in lead.study.roleLine" :key="fact"
          ><span v-if="i" aria-hidden="true"> · </span><b v-if="i === 0">{{ fact }}</b
          ><template v-else>{{ fact }}</template></template
        >
      </p>
      <p v-else-if="lead.role" class="byline">
        <b>{{ lead.role }}</b>
      </p>
      <p v-if="leadPage || linkOf(lead)" class="story-links">
        <RouterLink
          v-if="leadPage"
          class="head-link"
          :to="{ path: '/', hash: `#${leadPage.id}` }"
          replace
          aria-current-value="false"
          >Read the deep dive<span aria-hidden="true"> →</span></RouterLink
        >
        <a
          v-if="linkOf(lead)"
          class="head-link"
          :href="linkOf(lead).href"
          target="_blank"
          rel="noopener noreferrer"
          >Live at {{ hostOf(linkOf(lead).href) }}<span aria-hidden="true"> ↗</span
          ><span class="sr-only"> (opens in a new tab)</span></a
        >
      </p>

      <div class="lead-cols">
        <figure class="lead-fig">
          <PressPhoto
            :project="lead"
            variant="card"
            :to="leadPage ? { path: '/', hash: `#${leadPage.id}` } : null"
            :href="leadPage ? '' : linkOf(lead)?.href || ''"
          />
          <figcaption v-if="lead.imageAlt" class="cap">{{ lead.imageAlt }}</figcaption>
        </figure>
        <div class="lead-text">
          <div class="body">
            <p class="drop">{{ lead.blurb }}</p>
            <p>{{ detailLine(lead) }}</p>
          </div>
          <div v-if="hasOutcome(lead)" class="result tint-panel">
            <h4 class="tint-panel-label">The result</h4>
            <p>{{ lead.outcome.body }}</p>
          </div>
          <p class="stack-line"><b>Stack</b>{{ stackOf(lead) }}</p>
        </div>
      </div>
    </article>

    <div v-if="sides.length" class="sides">
      <article v-for="p in sides" :key="p.slug" class="story side-story">
        <PressPhoto class="side-fig" :project="p" variant="panel" :href="linkOf(p)?.href || ''" />
        <div class="side-text">
          <p class="kicker">{{ p.tech[0] }}</p>
          <h3 class="hed m">{{ p.hed || p.title }}</h3>
          <p v-if="p.role" class="credit">{{ p.role }}</p>
          <p v-if="linkOf(p)" class="story-links">
            <a
              class="head-link"
              :href="linkOf(p).href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`View project: ${p.title} (opens in a new tab)`"
              >View project<span aria-hidden="true"> ↗</span></a
            >
          </p>
          <p v-else-if="p.status" class="credit">{{ p.status }}</p>
        </div>
        <div class="side-body">
          <p class="side-blurb">{{ p.blurb || p.description }}</p>
          <p class="side-detail">{{ detailLine(p) }}</p>
          <p v-if="hasOutcome(p)" class="side-result"><b>The result</b> {{ p.outcome.body }}</p>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import SectionHead from '../components/paper/SectionHead.vue'
import PressPhoto from '../components/paper/PressPhoto.vue'
import { computed } from 'vue'
import { WORK_PARTS, lead, sideStories, pageById, detailLine } from '../data/edition'

const leadPage = lead ? pageById(lead.slug) : null
const linkOf = (p) => p.links?.find((l) => l.href) ?? null
const hostOf = (href) => href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
const hasOutcome = (p) => Boolean(p.outcome?.body?.trim())
const stackOf = (p) => {
  const stack = p.study?.meta?.find((m) => m.label === 'Stack')?.value
  return stack || p.tech.join(' · ')
}

/* On a phone the page is split across sheets (data/edition.js →
   PHONE_SHEETS) and each sheet prints one part of it; -1 is the whole page. */
const props = defineProps({ part: { type: Number, default: -1 } })
const showLead = computed(() => props.part === -1 || WORK_PARTS[props.part]?.includes(lead))
const sides = computed(() =>
  props.part === -1 ? sideStories : (WORK_PARTS[props.part] || []).filter((p) => p !== lead),
)
</script>

<style scoped>
.work-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
}
.lead-story {
  grid-column: 1 / 9;
}
.sides {
  grid-column: 9 / -1;
  padding-left: var(--gutter);
  border-left: 1px solid var(--rule);
}
.lead-story .hed.xl {
  margin-top: 2px;
}
.lead-cols {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 3fr);
  gap: var(--gutter);
  margin-top: 6px;
}
.lead-fig {
  margin: 0;
}
.lead-text .body p + p {
  margin-top: 0.5em;
}
/* The lead's result, in the tinted panel (paper.css): a sentence, so not
   on red. */
.result {
  margin-top: 14px;
}
.result h4 {
  margin-bottom: 4px;
}
.result p {
  font: 400 15.5px/1.42 var(--font-serif);
}

.side-story {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  column-gap: 14px;
  align-items: start;
}
.side-story + .side-story {
  border-top: 1px solid var(--rule);
  margin-top: 14px;
  padding-top: 14px;
}
.side-fig {
  grid-row: 1 / 3;
}
.side-text .hed {
  margin-bottom: 4px;
}
.side-text .kicker {
  margin-bottom: 6px;
}
.side-body {
  grid-column: 2;
}
.side-blurb {
  font: 600 15.5px/1.35 var(--font-serif);
  margin-top: 6px;
}
.side-detail {
  font: 400 15px/1.4 var(--font-serif);
  color: var(--text-dim);
  margin-top: 4px;
}
.side-result {
  font: 400 15px/1.4 var(--font-serif);
  margin-top: 6px;
}
.side-result b {
  font: 700 11px var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-text);
}

/* ---- tablet: lead across the page, side stories two-up under it ---- */
@media (max-width: 1199.98px) {
  .lead-story,
  .sides {
    grid-column: 1 / -1;
  }
  .sides {
    padding-left: 0;
    border-left: 0;
    margin-top: 24px;
    padding-top: 18px;
    border-top: 4px solid var(--rule-strong);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--gutter);
  }
  .side-story,
  .side-story + .side-story {
    display: block;
    margin: 0 0 18px;
    padding: 0;
    border: 0;
  }
  .side-fig {
    margin-bottom: 8px;
  }
}

/* ---- phone: one column, pictures full width ---- */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .lead-cols,
  .sides {
    grid-template-columns: 1fr;
  }
  .side-story {
    border-top: 1px solid var(--rule);
    padding-top: 16px;
  }
}

/* ---- phone sheet: two stories ----
   The lead keeps its picture across the measure. A side story sets a small
   picture (40%) beside its kicker and headline, role and link, with its
   blurb and result under both. Reading text stays at 16px. */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .result p,
  .side-blurb,
  .side-detail,
  .side-result {
    font-size: 16px;
  }
  .single .lead-story .hed.xl {
    font-size: clamp(36px, 11vw, 48px);
  }
  .single .lead-fig .cap {
    display: none;
  }
  .single .lead-cols {
    gap: 12px;
  }
  .single .sides {
    margin-top: 18px;
    padding-top: 14px;
  }
  .single .sides:first-child {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }
  .single .lead-story + .sides {
    border-top: 4px solid var(--rule-strong);
  }
  .single .sides,
  .single .side-story {
    display: grid;
  }
  .single .side-story {
    grid-template-columns: 40% minmax(0, 1fr);
    column-gap: 14px;
    align-items: start;
  }
  .single .side-story + .side-story,
  .single .side-story:first-child {
    margin: 0;
    padding: 0;
    border: 0;
  }
  .single .side-story + .side-story {
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid var(--rule);
  }
  .single .side-fig {
    grid-row: auto;
    margin: 0;
  }
  .single .side-text .hed {
    font-size: 21px;
  }
  .single .side-text .story-links {
    margin: 0;
  }
  .single .side-body {
    grid-column: 1 / -1;
  }
}
</style>
