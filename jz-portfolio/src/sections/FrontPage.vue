<template>
  <!-- The nameplate, across the full measure on a heavy rule. The year,
       the Philippines and GMT+8 are in the lead paragraph and the numbers
       box below, so nothing above the nameplate repeats them. -->
  <header class="fp-head">
    <p class="masthead">{{ MASTHEAD }}</p>
    <!-- Today's date in Manila. Filled in onMounted only: the prerendered
         HTML carries an empty slot (a no-break space, so the baseline is
         already there), so a static build never prints a stale date and
         hydration has nothing to disagree about. The slot's width is
         reserved in CSS, so the masthead does not move when it fills. -->
    <time class="fp-date" :datetime="today.iso || null">{{ today.label || ' ' }}</time>
  </header>

  <!-- DOM order is headline → lead story → rail → portrait column, and the
       grid places them. scripts/verify-prerender.mjs reads the stretch from
       the <h1> to the numbers box (class="stats …") and expects exactly the
       three calls to action in it, the filled one pointing at /#work. -->
  <div class="fp-grid">
    <div class="fp-hedblock">
      <p class="kicker red">{{ JOB_TITLE }}</p>
      <!-- The claim, set in tabloid caps by CSS — the source stays in
           sentence case, so the words a crawler reads are the words as
           written. -->
      <h1 class="hed fp-hed" data-page-heading tabindex="-1">
        Need a design? Done. Need it built? <span class="hl">Also me.</span>
      </h1>
    </div>

    <article class="fp-lead">
      <!-- The lead paragraph, then its byline set right beneath it, flush
           right, then the rest of the story. The byline is the page's one
           printing of the full legal name in the body text. -->
      <div class="body">
        <p class="drop">{{ ABOUT[0] }}</p>
      </div>
      <div class="body">
        <p v-for="para in ABOUT.slice(1)" :key="para" class="noindent">{{ para }}</p>
      </div>
      <p class="byline fp-byline">
        By <b>{{ FULL_NAME }}</b> · {{ JOB_TITLE }}
      </p>

      <!-- In-book links replace rather than push: like a page turn, jumping
           to a page reflects it in the hash without a history entry. -->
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
          >What I build</RouterLink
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
    </article>

    <aside class="fp-rail">
      <section class="avail" aria-labelledby="fp-avail">
        <h2 id="fp-avail" class="avail-head">Available for work</h2>
        <ul class="avail-list">
          <li v-for="item in offers" :key="item">{{ item }}</li>
        </ul>
        <a class="avail-mail" :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>
        <RouterLink
          class="avail-note"
          :to="{ path: '/', hash: '#contact' }"
          replace
          aria-current-value="false"
          >{{ AVAILABLE_NOTE }}</RouterLink
        >
      </section>

      <section class="featured" aria-labelledby="fp-featured">
        <h2 id="fp-featured" class="rail-head">Featured this week</h2>
        <ol>
          <li v-for="item in featuredItems" :key="item.project.slug">
            <RouterLink
              :to="item.to"
              :replace="item.to.path === '/'"
              aria-current-value="false"
              class="feat-link"
            >
              <span class="feat-title">{{ item.project.hed || item.project.title }}</span>
              <span class="feat-blurb">{{ item.project.blurb || item.project.description }}</span>
            </RouterLink>
          </li>
        </ol>
      </section>
    </aside>

    <div class="fp-photo-col">
      <figure class="fp-photo">
        <PortraitFrame />
      </figure>

      <!-- Only what metrics.js says. -->
      <div class="stats numbers">
        <h2 class="rail-head">By the numbers</h2>
        <dl>
          <div v-for="m in metrics" :key="m.label">
            <dt>{{ m.value }}</dt>
            <dd>
              <RouterLink
                v-if="m.href"
                :to="{ path: '/', hash: m.href }"
                replace
                aria-current-value="false"
                >{{ m.label }}</RouterLink
              >
              <template v-else>{{ m.label }}</template>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import PortraitFrame from '../components/PortraitFrame.vue'
import {
  ABOUT,
  AVAILABILITY,
  AVAILABLE_NOTE,
  EDITION_TIME_ZONE,
  EMAIL,
  FULL_NAME,
  JOB_TITLE,
  MASTHEAD,
  PROFILES,
} from '../data/site'
import { metrics } from '../data/metrics'
import { FRONT_FEATURED, projectBySlug, storyLink } from '../data/edition'

const linkedin = PROFILES.find((u) => u.includes('linkedin.com'))

/* The availability line minus its "open" flag, which the box's heading
   already says: frontend · ui/ux · design systems · freelance. */
const offers = AVAILABILITY.split('·')
  .map((s) => s.trim())
  .filter((s) => s && s !== 'open')

const featuredItems = FRONT_FEATURED.map((slug) => ({
  project: projectBySlug(slug),
  to: storyLink(slug),
}))

/* The date beside the nameplate, e.g. SUNDAY, DECEMBER 13, 2026 (the caps
   are CSS), and its machine form, 2026-12-13, both in Manila. Browser only:
   see the comment on the <time> above. */
const today = reactive({ label: '', iso: '' })
onMounted(() => {
  const now = new Date()
  const zone = { timeZone: EDITION_TIME_ZONE }
  today.label = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...zone,
  }).format(now)
  const part = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      ...zone,
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  today.iso = `${part.year}-${part.month}-${part.day}`
})
</script>

<style scoped>
/* ---------- nameplate ----------
   The masthead fills the measure: Oswald Bold sets THE JULIA DAILY about
   6.45em wide (6.5 leaves room for rounding and the fallback face), so
   the measure divided by that fills the line. Capped at 240px on very wide
   screens. From 768px up the date shares the line, on the nameplate's
   baseline, so the nameplate fills what the date leaves. */
.fp-head {
  /* The date's slot. JetBrains Mono advances 0.6em a character, plus 0.1em
     of tracking: the longest date, WEDNESDAY, SEPTEMBER 30, 2026, is 29
     characters, 20.3em. Reserved up front so nothing moves when it fills. */
  --date-size: 13px;
  --date-w: calc(var(--date-size) * 20.5);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--gutter);
  border-bottom: 5px solid var(--rule-strong);
  padding-bottom: clamp(6px, 1vh, 12px);
  margin-bottom: clamp(16px, 2.6vh, 30px);
}
.masthead {
  font: 700
    min(calc((100vw - 2 * var(--margin-x) - 12px - var(--date-w) - var(--gutter)) / 6.5), 140px) /
    0.84 var(--font-display);
  text-transform: uppercase;
  white-space: nowrap;
  letter-spacing: -0.005em;
}
.fp-date {
  flex: none;
  width: var(--date-w);
  text-align: right;
  font: 500 var(--date-size) / 1 var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--text-dim);
}

/* ---------- the page ----------
   desktop:  portrait (4) | headline (8)
             portrait     | lead story (4) | rail (4)                   */
.fp-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  align-items: start;
}
.fp-hedblock {
  grid-column: 5 / -1;
  grid-row: 1;
  padding-bottom: clamp(12px, 1.8vh, 22px);
  margin-bottom: clamp(12px, 1.8vh, 22px);
  border-bottom: 1px solid var(--rule);
}
.fp-lead {
  grid-column: 5 / 9;
  grid-row: 2;
}
.fp-rail {
  grid-column: 9 / -1;
  grid-row: 2;
  padding-left: var(--gutter);
  border-left: 1px solid var(--rule);
}
.fp-photo-col {
  grid-column: 1 / 5;
  grid-row: 1 / 3;
  padding-right: var(--gutter);
  border-right: 1px solid var(--rule);
  /* the column rule runs the height of the page body */
  align-self: stretch;
}
.fp-hed {
  font-size: clamp(40px, 4.6vw, 84px);
  line-height: 1;
}
/* The mark as a band the height of the caps rather than the font's whole
   content area, which at this size and leading would paint over the lines
   above and below. */
.fp-hed .hl {
  padding-inline: 0.12em;
  background: linear-gradient(var(--accent), var(--accent)) 0 62% / 100% 0.9em no-repeat;
  color: var(--on-accent);
}
.fp-lead .body p + p {
  margin-top: 0.5em;
}
/* the byline, flush right under the lead paragraph */
.fp-byline {
  text-align: right;
  margin: 6px 0 10px;
  padding-top: 6px;
  border-top: 1px solid var(--rule-faint);
}
.fp-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}
.fp-cta .btn {
  min-height: 44px;
}

/* ---------- rail ---------- */
.rail-head {
  font: 700 clamp(18px, 1.4vw, 22px) / 1 var(--font-display);
  border-bottom: 3px solid var(--rule-strong);
  padding-bottom: 6px;
  margin-bottom: 4px;
}
/* The call to action, as a solid charcoal panel with cream type. */
.avail {
  background: var(--panel);
  color: var(--on-panel);
  padding: 16px 18px 14px;
  margin-bottom: clamp(16px, 2.4vh, 28px);
}
.avail .avail-note {
  color: var(--on-panel);
}
.avail .avail-mail:hover,
.avail .avail-note:hover {
  color: var(--on-panel);
  text-decoration-color: var(--accent);
}
.avail .avail-note {
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--on-panel) 40%, transparent);
  text-underline-offset: 3px;
}
.avail-head {
  font: 700 clamp(26px, 2.3vw, 40px) / 0.95 var(--font-display);
  margin-bottom: 8px;
}
.avail-head::before {
  content: '';
  display: inline-block;
  width: 0.36em;
  height: 0.36em;
  margin-right: 0.3em;
  vertical-align: 0.14em;
  background: var(--accent);
}
.avail-list {
  list-style: none;
  margin: 0 0 8px;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 16px;
  font: 500 12.5px/1.5 var(--font-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.avail-mail {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font: 600 clamp(17px, 1.3vw, 20px) var(--font-serif);
  text-decoration: underline;
  text-underline-offset: 4px;
  overflow-wrap: anywhere;
}
.avail-mail:hover,
.avail-note:hover {
  color: var(--accent-text);
}
.avail-note {
  display: block;
  font: italic 15px/1.4 var(--font-serif);
  color: var(--text-dim);
}

.featured ol {
  list-style: none;
  margin: 0;
  padding: 0;
}
.featured li + li {
  border-top: 1px dotted var(--rule-faint);
}
.feat-link {
  display: block;
  padding: 9px 0 10px;
}
.feat-title {
  display: block;
  font: 700 clamp(19px, 1.45vw, 24px) / 1 var(--font-display);
  text-transform: uppercase;
  margin-bottom: 3px;
}
.feat-blurb {
  display: block;
  font: 400 15px/1.4 var(--font-serif);
  color: var(--text-dim);
}
.feat-link:hover .feat-title {
  color: var(--accent-text);
}

/* ---------- portrait column ---------- */
.fp-photo {
  margin: 0 0 clamp(14px, 2vh, 24px);
}
.numbers {
  border-top: 0;
}
/* Flush left: each figure in red over its label, every figure and label
   on the same left edge, two to a row. */
.numbers dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px var(--gutter);
  margin: 10px 0 0;
}
.numbers dl > div {
  border-top: 1px solid var(--rule-faint);
  padding-top: 6px;
}
.numbers dt {
  font: 700 clamp(36px, 3.2vw, 56px) / 0.95 var(--font-display);
  color: var(--accent);
  text-align: left;
}
.numbers dd {
  margin: 2px 0 0;
  font: 400 15px/1.25 var(--font-serif);
  color: var(--text-dim);
}
.numbers dd a {
  color: var(--text);
  text-decoration: underline;
  text-decoration-color: var(--text-faint);
  text-underline-offset: 3px;
}
.numbers dd a:hover {
  color: var(--accent-text);
}

/* ---------- tablet: two columns ---------- */
@media (max-width: 1199.98px) {
  .fp-hedblock {
    grid-column: 1 / -1;
  }
  .fp-photo-col {
    grid-column: 1 / 6;
    grid-row: 2 / 4;
  }
  .fp-lead {
    grid-column: 6 / -1;
    grid-row: 2;
  }
  .fp-rail {
    grid-column: 6 / -1;
    grid-row: 3;
    padding-left: 0;
    border-left: 0;
    margin-top: 24px;
    padding-top: 20px;
    border-top: 1px solid var(--rule);
  }
  .fp-hed {
    font-size: clamp(40px, 7vw, 76px);
  }
}

/* ---------- phone: one column ---------- */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  /* the date drops under the nameplate, flush left, and the nameplate takes
     the whole measure again */
  .fp-head {
    --date-size: 12px;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .masthead {
    font-size: min(calc((100vw - 2 * var(--margin-x) - 12px) / 6.5), 240px);
  }
  .fp-date {
    width: auto;
    text-align: left;
  }
  /* stretch: the grid's align-items: start would shrink every block to its
     content (the portrait, whose print is absolutely positioned, to nothing) */
  .fp-grid {
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }
  /* Round 5, the phone's front page, top to bottom: the headline; the
     "Available for work" box with the email and the way to the coupon,
     above the fold; the lead paragraph; the portrait at 60% under it; the
     rest of the story and its calls to action; Featured this week as a
     compact list; the numbers two by two. The DOM order (which crawlers
     and verify-prerender read) is the desktop's; only the boxes move. */
  .fp-photo-col,
  .fp-rail,
  .fp-lead {
    display: contents;
  }
  .avail {
    order: 1;
    margin: 0 0 16px;
    padding: 14px 16px 8px;
  }
  .avail-mail {
    font-size: 18px;
  }
  .fp-hedblock {
    padding-bottom: 12px;
    margin-bottom: 14px;
  }
  .fp-lead > .body:first-child {
    order: 2;
  }
  .fp-photo {
    order: 3;
    width: 60%;
    margin: 12px 0 18px;
  }
  .fp-lead > .body:nth-child(2) {
    order: 4;
  }
  .fp-byline {
    order: 5;
  }
  .fp-cta {
    order: 6;
  }
  .featured {
    order: 7;
    margin-top: 20px;
  }
  /* title and one line: the rest of the blurb is on the story itself */
  .feat-link {
    padding: 8px 0 9px;
  }
  .feat-title {
    font-size: 20px;
  }
  .feat-blurb {
    font-size: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .avail-note,
  .numbers dd {
    font-size: 16px;
  }
  .avail-note {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  /* the 44px tap box hangs below the label, so a linked label sits as
     close under its figure as a plain one */
  .numbers dd a {
    display: inline-flex;
    align-items: flex-start;
    min-height: 44px;
  }
  /* the calls to action as a block: the filled one across the measure, the
     ghosts sharing the row beneath, so none is left alone on a ragged line */
  .fp-cta .btn {
    flex: 1 1 0;
    justify-content: center;
  }
  .fp-cta .btn.solid {
    flex-basis: 100%;
  }
  .fp-cta {
    margin-top: 12px;
  }
  .numbers {
    order: 8;
    margin-top: 18px;
  }
  .numbers dl {
    gap: 6px var(--gutter);
  }
  .numbers dt {
    font-size: 36px;
  }
  .fp-hed {
    font-size: clamp(36px, 11vw, 56px);
  }
}

/* the narrowest phones (under 375px): a smaller portrait and figures, so
   the front page still fits about two screens */
@media (max-width: 374.98px) {
  .fp-photo {
    width: 50%;
  }
  .numbers dt {
    font-size: 32px;
  }
  .feat-title {
    font-size: 18px;
  }
}

/* a phone on its side: the nameplate held to a size that leaves the
   headline on the first screen */
@media (max-height: 500px) and (pointer: coarse) {
  .masthead {
    font-size: min(calc((100vw - 2 * var(--margin-x) - 12px) / 6.5), 72px);
  }
  .fp-hed {
    font-size: clamp(36px, 6vw, 52px);
  }
}
</style>
