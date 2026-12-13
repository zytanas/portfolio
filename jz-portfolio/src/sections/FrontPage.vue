<template>
  <header class="fp-head">
    <div class="ears">
      <p v-if="remote" class="ear">
        <b>{{ remote.label }}</b
        >{{ remote.value }}
      </p>
      <p class="masthead">{{ MASTHEAD }}</p>
      <p v-if="since" class="ear ear-r">
        <b>{{ since.label }}</b
        >{{ since.value }}
      </p>
    </div>
    <!-- The date is filled in on the client only, in onMounted: the
         prerendered HTML stays byte-stable between builds and hydration has
         nothing to disagree about. -->
    <p class="dateline">
      <span>{{ DATELINE }}</span>
      <span class="today">{{ today }}</span>
    </p>
  </header>

  <p class="kicker red">{{ JOB_TITLE }}</p>
  <!-- The claim, set in tabloid caps by CSS — the source stays in sentence
       case, so the words a crawler (and verify-prerender) reads are the
       words as written. -->
  <h1 class="hed xl fp-hed" data-page-heading tabindex="-1">
    Need a design? Done. Need it built? <span class="hl">Also me.</span>
  </h1>
  <p class="dek fp-dek">{{ HERO_LEDE }}</p>
  <p class="byline">
    By <b>{{ FULL_NAME }}</b> · {{ JOB_TITLE }}
  </p>

  <div class="front-grid">
    <figure class="fp-photo">
      <PortraitFrame />
      <figcaption class="cap">
        <b>{{ SITE_NAME }}</b
        >, {{ JOB_TITLE }}. Hover or tap the print for colour.
      </figcaption>
    </figure>

    <div class="fp-lead">
      <template v-if="leadPage">
        <p class="label">Inside · {{ leadPage.folio }}</p>
        <h2 class="hed m">{{ lead.hed || lead.title }}</h2>
        <p v-if="lead.study?.tagline" class="dek">{{ lead.study.tagline }}</p>
        <div class="body">
          <p class="drop">{{ leadExcerpt }}</p>
        </div>
        <p class="jump">
          Continued on
          <RouterLink :to="{ path: '/', hash: `#${leadPage.id}` }" replace
            >{{ leadPage.folio }}, {{ leadPage.label }}</RouterLink
          >
        </p>
      </template>

      <!-- In-book links replace rather than push: like a page turn, jumping
           to a page reflects it in the hash without a history entry.
           Three calls to action, one filled: the work is the highest-value
           first action. scripts/verify-prerender.mjs holds this hierarchy —
           exactly three `.btn` links between the <h1> and the numbers box,
           the filled one pointing at /#work. -->
      <div class="fp-cta">
        <RouterLink
          class="btn solid"
          :to="{ path: '/', hash: '#work' }"
          replace
          aria-current-value="false"
          >View work →</RouterLink
        >
        <RouterLink
          class="btn ghost"
          :to="{ path: '/', hash: '#skills' }"
          replace
          aria-current-value="false"
          >What I do →</RouterLink
        >
        <a
          v-if="linkedin"
          class="btn ghost"
          :href="linkedin"
          target="_blank"
          rel="me noopener noreferrer"
          >LinkedIn ↗</a
        >
      </div>
    </div>

    <aside class="fp-aside">
      <p class="label">In this edition</p>
      <ol class="index-list">
        <li v-for="page in contents" :key="page.id">
          <RouterLink :to="{ path: '/', hash: `#${page.id}` }" replace aria-current-value="false">{{
            page.label
          }}</RouterLink>
          <span>{{ page.folio }}</span>
        </li>
      </ol>

      <!-- Only what metrics.js says. -->
      <div class="stats numbers">
        <h3 class="numbers-head">By the numbers</h3>
        <dl>
          <template v-for="m in metrics" :key="m.label">
            <dt>{{ m.value }}</dt>
            <dd>
              {{ m.label }}
              <RouterLink
                v-if="m.href"
                class="num-link"
                :to="{ path: '/', hash: m.href }"
                replace
                :aria-label="`${m.value} ${m.label} — open page`"
                aria-current-value="false"
                >→</RouterLink
              >
            </dd>
          </template>
        </dl>
      </div>
    </aside>
  </div>

  <!-- Tool names only, from stack.js. The moving strip is decorative and
       hidden from assistive tech; the same list is read once, plainly. -->
  <div class="ticker">
    <p class="sr-only">In the toolbox: {{ toolNames.join(', ') }}.</p>
    <div class="run" aria-hidden="true">
      <span v-for="n in 2" :key="n" class="run-half">
        <b v-for="tool in stackFlat" :key="`${n}-${tool.name}`"
          >{{ tool.name }}<i>{{ tool.cat }}</i></b
        >
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PortraitFrame from '../components/PortraitFrame.vue'
import {
  DATELINE,
  FULL_NAME,
  HERO_LEDE,
  JOB_TITLE,
  MASTHEAD,
  PROFILES,
  SITE_NAME,
} from '../data/site'
import { metrics } from '../data/metrics'
import { stackFlat } from '../data/stack'
import { HOME_PAGES, excerpt, lead, pageById } from '../data/edition'

const since = metrics.find((m) => m.key === 'since')
const remote = metrics.find((m) => m.key === 'remote')
const linkedin = PROFILES.find((u) => u.includes('linkedin.com'))
const toolNames = stackFlat.map((t) => t.name)

const contents = HOME_PAGES.filter((p) => p.id !== 'top')
const leadPage = lead ? pageById(lead.slug) : null

/* A teaser of the long read: the first beat of the study, cut on a word. */
const leadExcerpt = computed(() =>
  excerpt(lead?.study?.beats?.[0]?.body || lead?.description || '', 340),
)

const today = ref('')
onMounted(() => {
  today.value = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())
})
</script>

<style scoped>
.ears {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) 150px;
  align-items: center;
  gap: 16px;
  margin-top: 4px;
}
.ear {
  border: 1px solid var(--border);
  padding: 6px 8px;
  font: 600 15px/1.2 var(--font-display);
  text-transform: uppercase;
}
.ear b {
  display: block;
  font: 500 9.5px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 3px;
}
.ear-r {
  text-align: right;
}
.masthead {
  font: 700 clamp(40px, 6.4vw, 92px) / 0.9 var(--font-display);
  text-align: center;
  text-transform: uppercase;
  white-space: nowrap;
}
.dateline {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  border-top: 1px solid var(--border);
  border-bottom: 3px double var(--border);
  padding: 5px 2px;
  margin: 10px 0 16px;
  font: 500 10.5px/1.2 var(--font-mono);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}
.today:empty {
  display: none;
}

.fp-hed {
  max-width: 22ch;
}
/* The mark as a band the height of the caps rather than the font's whole
   content area, which at this size and leading would paint over the lines
   above and below. */
.fp-hed .hl {
  padding-inline: 0.12em;
  background: linear-gradient(var(--text), var(--text)) 0 58% / 100% 1.02em no-repeat;
}
.fp-dek {
  max-width: 62ch;
}

.front-grid {
  display: grid;
  grid-template-columns: 1fr 1.7fr 1fr;
  margin-top: 14px;
}
.front-grid > * {
  padding: 0 18px;
  border-left: 1px solid var(--border);
}
.front-grid > :first-child {
  padding-left: 0;
  border-left: 0;
}
.front-grid > :last-child {
  padding-right: 0;
}
.fp-photo {
  margin: 0;
}
.fp-lead .label {
  margin-bottom: 4px;
}
.fp-lead .hed {
  margin-bottom: 2px;
}
.fp-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.index-list {
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
}
.index-list li {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 6px 0;
  border-bottom: 1px dotted var(--border-soft);
  font-size: 15px;
}
/* dotted leader between the title and its folio */
.index-list li::after {
  content: '';
  order: 2;
  flex: 1;
  border-bottom: 1px dotted var(--text-faint);
  transform: translateY(-4px);
}
.index-list a {
  order: 1;
}
.index-list a:hover {
  color: var(--accent);
}
.index-list span {
  order: 3;
  font: 500 11px var(--font-mono);
}

.numbers {
  border: 2px solid var(--border);
  padding: 10px 12px;
  margin-top: 16px;
}
.numbers-head {
  font: 700 12px var(--font-mono);
  letter-spacing: 0.14em;
  text-align: center;
  border-bottom: 1px solid var(--border);
  padding-bottom: 6px;
  margin-bottom: 6px;
}
.numbers dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px 10px;
  align-items: baseline;
  margin: 0;
}
.numbers dt {
  font: 700 30px/1 var(--font-display);
  text-align: right;
}
.numbers dd {
  margin: 0;
  font-size: 14px;
  line-height: 1.25;
  color: var(--text-dim);
}
.num-link {
  font-family: var(--font-mono);
  color: var(--text);
}
.num-link:hover {
  color: var(--accent);
}

/* ---- ticker ---- */
.ticker {
  margin-top: 18px;
  border-top: 3px double var(--border);
  border-bottom: 1px solid var(--border);
  padding: 7px 0;
  overflow: hidden;
  white-space: nowrap;
  font: 400 11.5px var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.run {
  display: inline-flex;
  animation: tick 50s linear infinite;
}
.run-half {
  display: inline-flex;
  flex: none;
}
.run b {
  font-weight: 500;
  margin-right: 26px;
}
.run i {
  font-style: normal;
  color: var(--text-faint);
  margin-left: 6px;
}
@keyframes tick {
  to {
    transform: translateX(-50%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ticker {
    white-space: normal;
  }
  .run-half + .run-half {
    display: none;
  }
  .run-half {
    flex-wrap: wrap;
  }
}

@media (max-width: 900px) {
  .ears {
    grid-template-columns: 1fr;
  }
  .ear {
    display: none;
  }
  .masthead {
    white-space: normal;
    font-size: clamp(38px, 11vw, 64px);
  }
  .front-grid {
    grid-template-columns: 1fr;
  }
  .front-grid > * {
    padding: 14px 0 0;
    border-left: 0;
    border-top: 1px solid var(--border);
    margin-top: 14px;
  }
  .front-grid > :first-child {
    padding-top: 0;
    border-top: 0;
    margin-top: 0;
  }
  .fp-photo {
    max-width: 300px;
  }
}
</style>
