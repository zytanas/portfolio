<template>
  <!-- The nameplate and dateline stay on screen while the page scrolls in the
       book (sticky inside the sheet). The masthead is sized to fill the
       measure between its two ears. -->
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
      <p class="dek fp-dek">{{ HERO_LEDE }}</p>
      <p class="byline">
        By <b>{{ FULL_NAME }}</b> · {{ JOB_TITLE }}
      </p>
      <div class="body">
        <p v-for="(para, i) in ABOUT" :key="i" :class="{ drop: i === 0 }">{{ para }}</p>
      </div>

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
        <figcaption class="cap">
          {{ PORTRAIT_CAPTION }} <span class="hint">{{ PRINT_HINT }}</span>
        </figcaption>
      </figure>

      <!-- Only what metrics.js says. -->
      <div class="stats numbers">
        <h2 class="rail-head">By the numbers</h2>
        <dl>
          <template v-for="m in metrics" :key="m.label">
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
          </template>
        </dl>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import PortraitFrame from '../components/PortraitFrame.vue'
import {
  ABOUT,
  AVAILABILITY,
  AVAILABLE_NOTE,
  DATELINE,
  EMAIL,
  FULL_NAME,
  HERO_LEDE,
  JOB_TITLE,
  MASTHEAD,
  PORTRAIT_CAPTION,
  PRINT_HINT,
  PROFILES,
} from '../data/site'
import { metrics } from '../data/metrics'
import { FRONT_FEATURED, projectBySlug, storyLink } from '../data/edition'

const since = metrics.find((m) => m.key === 'since')
const remote = metrics.find((m) => m.key === 'remote')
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
/* ---------- nameplate ---------- */
.fp-head {
  background: var(--grain), var(--bg);
}
/* In the book the nameplate and dateline hold at the top of the sheet while
   the page scrolls under them. The sheet's top margin is pulled inside the
   sticky block, so nothing peeks above it. */
:global(html.is-book .fp-head) {
  position: sticky;
  top: calc(-1 * var(--margin-y));
  z-index: 4;
  margin-top: calc(-1 * var(--margin-y));
  padding-top: var(--margin-y);
}
.ears {
  --ear: clamp(110px, 10vw, 180px);
  display: grid;
  grid-template-columns: var(--ear) minmax(0, 1fr) var(--ear);
  align-items: center;
  gap: var(--gutter);
}
.ear {
  border: 1px solid var(--border);
  padding: 8px 10px;
  font: 600 clamp(17px, 1.4vw, 22px) / 1.15 var(--font-display);
  text-transform: uppercase;
}
.ear b {
  display: block;
  font: 500 11px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.ear-r {
  text-align: right;
}
/* Sized to the measure between the ears: Oswald Bold sets THE JZOA DAILY
   about 6.4em wide (6.6 leaves room for rounding), so the width left over divided by that fills the line.
   Capped near 200px on very wide screens. */
.masthead {
  font: 700
    min(
      calc((100vw - 2 * var(--margin-x) - 2 * var(--ear) - 2 * var(--gutter) - 12px) / 6.6),
      200px
    ) /
    0.84 var(--font-display);
  text-align: center;
  text-transform: uppercase;
  white-space: nowrap;
  letter-spacing: -0.005em;
}
.dateline {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  border-top: 2px solid var(--border);
  border-bottom: 4px double var(--border);
  padding: 7px 2px;
  margin: clamp(8px, 1.2vh, 14px) 0 clamp(14px, 2.2vh, 26px);
  font: 500 12px/1.2 var(--font-mono);
  letter-spacing: 0.09em;
  text-transform: uppercase;
}
.today:empty {
  display: none;
}

/* ---------- the page ----------
   desktop:  portrait | headline (9 cols)
             portrait | lead story (5) | rail (4)                       */
.fp-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  align-items: start;
}
.fp-hedblock {
  grid-column: 4 / -1;
  grid-row: 1;
  padding-bottom: clamp(12px, 1.8vh, 22px);
  margin-bottom: clamp(12px, 1.8vh, 22px);
  border-bottom: 1px solid var(--border);
}
.fp-lead {
  grid-column: 4 / 9;
  grid-row: 2;
}
.fp-rail {
  grid-column: 9 / -1;
  grid-row: 2;
  padding-left: var(--gutter);
  border-left: 1px solid var(--border);
}
.fp-photo-col {
  grid-column: 1 / 4;
  grid-row: 1 / 3;
  padding-right: var(--gutter);
  border-right: 1px solid var(--border);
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
.fp-dek {
  margin-top: 0;
}
.fp-lead .body p + p {
  margin-top: 0.5em;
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
  border-bottom: 3px solid var(--border);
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
.avail .avail-list li + li::before,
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
  gap: 2px 0;
  font: 500 12.5px/1.5 var(--font-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.avail-list li + li::before {
  content: '·';
  margin: 0 8px;
  color: var(--text-dim);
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
  border-top: 1px dotted var(--border-soft);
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
.fp-photo .cap .hint {
  color: var(--text-faint);
}
.numbers {
  border-top: 0;
}
.numbers dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 12px;
  align-items: baseline;
  margin: 6px 0 0;
}
.numbers dt {
  font: 700 clamp(28px, 2.3vw, 40px) / 1 var(--font-display);
  text-align: right;
}
.numbers dd {
  margin: 0;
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
  .ears {
    grid-template-columns: 1fr;
  }
  .ear {
    display: none;
  }
  .masthead {
    font-size: calc((100vw - 2 * var(--margin-x) - 12px) / 6.6);
  }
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
    border-top: 1px solid var(--border);
  }
  .fp-hed {
    font-size: clamp(40px, 7vw, 76px);
  }
}

/* ---------- phone: one column ---------- */
@media (max-width: 767.98px) {
  .fp-grid {
    display: flex;
    flex-direction: column;
  }
  /* the portrait under the headline, the numbers last */
  .fp-photo-col {
    display: contents;
  }
  .fp-photo {
    order: 2;
    margin-bottom: 20px;
  }
  .fp-lead {
    order: 3;
  }
  .fp-rail {
    order: 4;
  }
  .numbers {
    order: 5;
    margin-top: 24px;
  }
  .fp-hed {
    font-size: clamp(36px, 11vw, 56px);
  }
  .dateline {
    font-size: 11px;
  }
}
</style>
