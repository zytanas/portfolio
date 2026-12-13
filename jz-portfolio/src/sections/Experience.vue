<template>
  <SectionHead title="Experience" :note="sinceNote" />

  <div class="xp-grid">
    <!-- Each role set as a release entry, newest first: the period is the
         version line, the role is the release title, and what shipped are
         the notes (the description, a sentence a line, then the linked
         work). Only what experience.js says; no version numbers. -->
    <ol class="dispatches" reversed>
      <li v-for="(job, i) in roles" :key="job.role + job.org" class="dispatch">
        <p class="when">{{ job.period }}</p>
        <div>
          <p v-if="job.now" class="kicker red current">Current</p>
          <h3 class="hed l">{{ job.role }}</h3>
          <p v-if="job.clarifier" class="clarifier">{{ job.clarifier }}</p>
          <p class="where">{{ job.org }}</p>
          <!-- On a phone an entry longer than about six lines folds to its
               first few behind "Read more"; every word stays in the page. -->
          <ul :id="`xp-notes-${i}`" class="notes" :class="{ folded: folds(job) && !opened[i] }">
            <li v-for="line in notesOf(job)" :key="line">{{ line }}</li>
          </ul>
          <button
            v-if="folds(job)"
            class="more"
            type="button"
            :aria-expanded="String(Boolean(opened[i]))"
            :aria-controls="`xp-notes-${i}`"
            @click="opened[i] = !opened[i]"
          >
            {{ opened[i] ? 'Show less' : 'Read more' }}
          </button>
          <!-- What the role shipped, as links to the work itself. -->
          <p v-if="job.shipped?.length" class="shipped">
            <span class="shipped-label">Shipped</span>
            <template v-for="(item, i) in shippedOf(job)" :key="item.project.slug"
              ><RouterLink
                :to="item.to"
                :replace="item.to.path === '/'"
                aria-current-value="false"
                >{{ item.project.title }}</RouterLink
              ></template
            >
          </p>
        </div>
      </li>
    </ol>

    <aside class="xp-aside">
      <!-- A sentence lifted verbatim from a recommendation (`pull` in
           recommendations.js, checked to be an exact substring). -->
      <figure v-if="pull" class="pull">
        <blockquote>
          <p>{{ pull.pull }}</p>
        </blockquote>
        <figcaption>
          {{ pull.name }}<span>{{ pull.role }}</span>
        </figcaption>
      </figure>

      <section v-if="schooling.length" class="edu" aria-labelledby="xp-edu">
        <h3 id="xp-edu" class="aside-head">Education</h3>
        <div v-for="item in schooling" :key="item.role" class="edu-item">
          <p class="edu-when">{{ item.period }}</p>
          <h4 class="hed m">{{ item.role }}</h4>
          <p class="where">{{ item.org }}</p>
          <p class="edu-body">{{ item.description }}</p>
        </div>
      </section>
    </aside>
  </div>
</template>

<script setup>
import { computed, inject, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import SectionHead from '../components/paper/SectionHead.vue'
import { experience } from '../data/experience'
import { recommendations } from '../data/recommendations'
import { projectBySlug, storyLink } from '../data/edition'
import { metrics } from '../data/metrics'

// Newest release on top, by the year each role started.
const roles = experience
  .filter((e) => !e.education)
  .sort((a, b) => parseInt(b.period) - parseInt(a.period))
const schooling = experience.filter((e) => e.education)
// "Shipping since 2023", from the same metric the front page prints.
const since = metrics.find((m) => m.key === 'since')
const sinceNote = since
  ? `${since.label[0].toUpperCase()}${since.label.slice(1)} ${since.value}.`
  : ''
const pull = recommendations.find((r) => r.pull) ?? null

/* The description, one sentence a note. It splits only where a space
   follows the stop, so "vibeteams.ai)" stays whole. */
const notesOf = (job) =>
  job.description
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

/* The phone's fold: only in the swipe book (a button needs JavaScript),
   and only for an entry of more than about six lines at 390px. */
const book = inject('book', null)
const swipe = computed(() => Boolean(book?.swipe?.value))
const FOLD_AT = 260
const folds = (job) => swipe.value && job.description.length > FOLD_AT
const opened = reactive({})

const shippedOf = (job) =>
  job.shipped.map((slug) => ({ project: projectBySlug(slug), to: storyLink(slug) }))
</script>

<style scoped>
.xp-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  align-items: start;
}
.dispatches {
  grid-column: 1 / 9;
  list-style: none;
  margin: 0;
  padding: 0;
}
.xp-aside {
  grid-column: 9 / -1;
  padding-left: var(--gutter);
  border-left: 1px solid var(--rule);
  align-self: stretch;
}
.dispatch {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
  gap: var(--gutter);
  padding: clamp(12px, 1.8vh, 20px) 0;
  border-bottom: 1px solid var(--rule-faint);
}
.dispatch:first-child {
  padding-top: 0;
}
.dispatch:last-child {
  border-bottom: 0;
}
.when {
  font: 700 clamp(26px, 2.4vw, 40px) / 0.95 var(--font-display);
  color: var(--accent);
  text-transform: uppercase;
}
.current {
  margin-bottom: 6px;
}
.dispatch .hed {
  margin-bottom: 4px;
}
.clarifier {
  font: italic 16px var(--font-serif);
  color: var(--text-dim);
}
.where {
  font: 500 12px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 6px;
}
.notes {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 68ch;
}
.notes li {
  position: relative;
  padding: 3px 0 3px 20px;
  font: 400 var(--body-size) / 1.45 var(--font-serif);
}
/* a release note's bullet: a small red block */
.notes li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.75em;
  width: 8px;
  height: 8px;
  background: var(--accent);
}
.shipped {
  margin-top: 6px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: 18px;
  font: 400 16px var(--font-serif);
}
.shipped-label {
  font: 700 12px var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-text);
  margin-right: 4px;
}
.shipped a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}
.shipped a:hover {
  color: var(--accent-text);
}

/* ---- aside ---- */
.pull {
  margin: 0 0 clamp(20px, 3vh, 36px);
  padding: 4px 0 16px;
  border-bottom: 5px solid var(--rule-strong);
}
.pull blockquote {
  margin: 0;
}
.pull p {
  font: italic 400 clamp(26px, 2.4vw, 40px) / 1.12 var(--font-serif);
  text-wrap: balance;
}
.pull p::before {
  content: '“';
  display: block;
  font: 700 2.2em/0.6 var(--font-display);
  color: var(--accent);
  margin-bottom: 0.1em;
}
.pull figcaption {
  margin-top: 12px;
  font: 500 12px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.pull figcaption span {
  display: block;
  font-weight: 400;
  color: var(--text-dim);
  margin-top: 3px;
}
.aside-head {
  font: 700 clamp(18px, 1.4vw, 22px) / 1 var(--font-display);
  border-bottom: 3px solid var(--rule-strong);
  padding-bottom: 6px;
  margin-bottom: 10px;
}
.edu-when {
  font: 700 22px/1 var(--font-display);
  margin-bottom: 4px;
}
.edu-item .hed {
  margin-bottom: 4px;
}
.edu-body {
  font: 400 16px/1.45 var(--font-serif);
}

/* ---- tablet: roles across the page, the aside two-up under them ---- */
@media (max-width: 1199.98px) {
  .dispatches,
  .xp-aside {
    grid-column: 1 / -1;
  }
  .xp-aside {
    padding-left: 0;
    border-left: 0;
    border-top: 5px solid var(--rule-strong);
    margin-top: 12px;
    padding-top: 18px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--gutter);
  }
  .pull {
    border-bottom: 0;
    margin-bottom: 0;
  }
}

.more {
  display: none;
}

/* ---- phone ----
   Each role as a compact release entry: the period as a small red tab,
   the role, the org, the notes, and what it shipped as a two-column grid
   of links. */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .dispatch {
    grid-template-columns: 1fr;
    gap: 4px;
    padding: 14px 0;
  }
  .when {
    justify-self: start;
    font: 500 12px/1 var(--font-display);
    letter-spacing: 0.12em;
    color: var(--on-accent);
    background: var(--accent);
    padding: 4px 8px 3px;
  }
  .dispatch .current {
    display: none;
  }
  .dispatch .hed.l {
    font-size: 26px;
  }
  .where {
    margin-bottom: 4px;
  }
  .notes li {
    padding: 2px 0 2px 18px;
    line-height: 1.4;
  }
  .notes.folded {
    max-height: calc(16px * 1.4 * 4 + 8px);
    overflow: hidden;
    mask-image: linear-gradient(#000 55%, transparent);
  }
  .more {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font: 700 14px/1 var(--font-display);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text);
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 3px;
    text-underline-offset: 5px;
  }
  .shipped {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 14px;
    margin-top: 2px;
  }
  .shipped-label {
    grid-column: 1 / -1;
    margin-top: 4px;
  }
  .shipped a {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .pull p {
    font-size: clamp(21px, 6vw, 24px);
  }
  .pull {
    padding-bottom: 12px;
  }
  .xp-aside {
    grid-template-columns: 1fr;
  }
  .pull {
    border-bottom: 1px solid var(--rule-faint);
    margin-bottom: 18px;
  }
}

/* the narrowest phones: the role titles a size down */
@media (max-width: 374.98px) {
  .dispatch .hed.l {
    font-size: 23px;
  }
  .dispatch {
    padding: 12px 0;
  }
}
</style>
