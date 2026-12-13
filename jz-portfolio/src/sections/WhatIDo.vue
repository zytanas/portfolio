<template>
  <!-- On a phone each discipline is a sheet of its own (`part`); the
       section title prints on the first, and How I work at the foot of the
       last. -->
  <SectionHead v-if="part < 1" title="What I build" note="Three disciplines, one desk." />

  <!-- Three columns under column rules, in the order skills.js gives them
       (design → system → build). The bridge discipline (Design Systems)
       sits in the middle with heavier rules either side: it is the one that
       joins the other two. Every list on the page comes from skills.js. -->
  <div class="desk-cols" :class="{ single: part > -1 }">
    <article
      v-for="skill in shown"
      :key="skill.title"
      class="desk-col"
      :class="{ bridge: skill.bridge }"
    >
      <div class="desk-intro">
        <p class="kicker" :class="{ red: skill.bridge }">{{ skill.eyebrow }}</p>
        <h3 class="hed l">{{ skill.title }}</h3>
        <div class="body">
          <p class="drop">{{ skill.description }}</p>
        </div>
      </div>

      <div class="desk-detail">
        <div v-if="skill.deliverables?.length" class="blk">
          <h4 class="sub">What you get</h4>
          <ul class="gets">
            <li v-for="d in skill.deliverables" :key="d">{{ d }}</li>
          </ul>
        </div>

        <div v-if="skill.tools?.length" class="blk">
          <h4 class="sub">Tools</h4>
          <ul class="tools">
            <li v-for="t in skill.tools" :key="t">{{ t }}</li>
          </ul>
        </div>

        <div v-if="skill.proof?.length" class="blk">
          <h4 class="sub">Where it shows</h4>
          <ul class="proof">
            <li v-for="item in proofOf(skill)" :key="item.project.slug">
              <RouterLink :to="item.to" :replace="item.to.path === '/'" aria-current-value="false"
                ><b>{{ item.project.title }}</b> <span>{{ item.note }}</span></RouterLink
              >
            </li>
          </ul>
        </div>
      </div>
    </article>
  </div>

  <!-- How I work: the same continuum as a sequence, so it is numbered. -->
  <section
    v-if="PROCESS.length && (part === -1 || part === DESK_ORDER.length - 1)"
    class="process"
    aria-labelledby="how-i-work"
  >
    <h3 id="how-i-work" class="process-head">How I work</h3>
    <ol>
      <li v-for="(step, i) in PROCESS" :key="step.step">
        <span class="n" aria-hidden="true">{{ i + 1 }}</span>
        <div>
          <h4>{{ step.step }}</h4>
          <p>{{ step.body }}</p>
        </div>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import SectionHead from '../components/paper/SectionHead.vue'
import { computed } from 'vue'
import { PROCESS } from '../data/skills'
import { DESK_ORDER, projectBySlug, storyLink } from '../data/edition'

const proofOf = (skill) =>
  (skill.proof || []).map(({ slug, note }) => ({
    project: projectBySlug(slug),
    to: storyLink(slug),
    note,
  }))

/* On a phone the page is split across sheets (data/edition.js →
   PHONE_SHEETS) and each sheet prints one part of it; -1 is the whole page. */
const props = defineProps({ part: { type: Number, default: -1 } })
const shown = computed(() => (props.part > -1 ? [DESK_ORDER[props.part]] : DESK_ORDER))
</script>

<style scoped>
.desk-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.desk-col {
  padding: 0 var(--gutter);
  border-left: 1px solid var(--rule);
}
.desk-col:first-child {
  padding-left: 0;
  border-left: 0;
}
.desk-col:last-child {
  padding-right: 0;
}
.desk-col .hed {
  margin-bottom: 12px;
}
.desk-col.bridge {
  border-left: 4px double var(--rule-strong);
  border-right: 4px double var(--rule-strong);
}
/* The spread's red block: a solid red band over the bridge discipline. */
.desk-col.bridge .desk-intro {
  border-top: 10px solid var(--accent);
  padding-top: 12px;
}
.desk-col.bridge + .desk-col {
  border-left: 0;
}

.sub {
  font: 700 15px/1 var(--font-display);
  letter-spacing: 0.06em;
  border-top: 2px solid var(--rule-strong);
  padding-top: 8px;
  margin: 18px 0 6px;
}
.gets {
  list-style: none;
  margin: 0;
  padding: 0;
}
.gets li {
  position: relative;
  padding: 3px 0 3px 18px;
  font: 400 16px/1.38 var(--font-serif);
}
.gets li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.78em;
  width: 7px;
  height: 7px;
  background: var(--accent);
}
.tools {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tools li {
  padding: 5px 9px 4px;
  border: 1px solid var(--rule-faint);
  font: 500 13px var(--font-mono);
  letter-spacing: 0.04em;
}
.proof {
  list-style: none;
  margin: 0;
  padding: 0;
}
.proof li {
  font: 400 15px/1.4 var(--font-serif);
  color: var(--text-dim);
}
.proof li + li {
  border-top: 1px dotted var(--rule-faint);
}
.proof a {
  display: block;
  padding: 7px 0 8px;
}
.proof b {
  display: block;
  font: 700 17px/1.2 var(--font-display);
  text-transform: uppercase;
  color: var(--text);
  margin-bottom: 2px;
}
.proof a:hover b {
  color: var(--accent-text);
}

/* ---- how I work ---- */
.process {
  margin-top: clamp(22px, 3vh, 36px);
  border-top: 5px solid var(--rule-strong);
  padding-top: 10px;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  align-items: start;
}
.process-head {
  grid-column: 1 / 3;
  font: 700 clamp(26px, 2.4vw, 40px) / 0.95 var(--font-display);
}
.process ol {
  grid-column: 3 / -1;
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: var(--gutter);
}
.process li {
  display: flex;
  gap: 12px;
}
.process .n {
  flex: none;
  font: 700 clamp(40px, 3.6vw, 60px) / 0.8 var(--font-display);
  color: var(--accent);
}
.process h4 {
  font: 700 19px/1 var(--font-display);
  margin-bottom: 4px;
}
.process p {
  font: 400 16px/1.42 var(--font-serif);
}

/* ---- tablet: each discipline is a row, intro beside its detail ---- */
@media (max-width: 1199.98px) {
  .desk-cols {
    grid-template-columns: 1fr;
  }
  /* Two balanced newspaper columns per discipline: the intro and its lists
     flow down the first and into the second, so neither side is left
     short. Each block stays whole. */
  .desk-col,
  .desk-col:first-child,
  .desk-col:last-child,
  .desk-col.bridge {
    columns: 2;
    column-gap: var(--gutter);
    column-rule: 1px solid var(--rule);
    padding: 20px 0;
    border: 0;
    border-top: 1px solid var(--rule);
  }
  .desk-col:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .desk-col.bridge {
    border-top: 4px double var(--rule-strong);
    border-bottom: 4px double var(--rule-strong);
  }
  .desk-col.bridge + .desk-col {
    border-top: 0;
  }
  .desk-detail {
    display: contents;
  }
  .desk-intro,
  .blk {
    break-inside: avoid;
  }
  .blk:first-child .sub {
    margin-top: 0;
  }
  .process-head {
    grid-column: 1 / -1;
    margin-bottom: 12px;
  }
  .process ol {
    grid-column: 1 / -1;
  }
}

/* ---- phone: one column ---- */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .desk-col,
  .desk-col:first-child,
  .desk-col:last-child,
  .desk-col.bridge {
    columns: 1;
  }
  .blk:first-child .sub {
    margin-top: 18px;
  }
  .process ol {
    grid-template-columns: 1fr;
    row-gap: 16px;
  }
}

/* ---- phone sheet: one discipline ----
   kicker · headline · the paragraph · What you get (tight) · Tools (one row
   of chips) · Where it shows (two project names side by side, under a
   column rule) and, on the last sheet, How I work. */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .single .desk-col,
  .single .desk-col.bridge {
    padding-top: 0;
    border-top: 0;
    border-bottom: 0;
  }
  /* the bridge keeps its red band, across the top of its own sheet */
  .single .desk-col.bridge .desk-intro {
    border-top-width: 8px;
  }
  .single .desk-col .hed {
    margin-bottom: 8px;
  }
  .single .sub {
    margin: 14px 0 6px;
  }
  .single .gets li {
    padding: 1px 0 1px 18px;
    line-height: 1.35;
  }
  .single .tools {
    gap: 4px;
  }
  .single .tools li {
    padding: 4px 7px 3px;
    font-size: 12px;
  }
  .proof li {
    font-size: 16px;
  }
  .single .proof {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 14px;
  }
  .single .proof li:nth-child(n + 3) {
    display: none;
  }
  .single .proof li + li {
    border-top: 0;
    border-left: 1px solid var(--rule);
    padding-left: 14px;
  }
  .single .proof a {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0;
  }
  .single .proof b {
    margin: 0;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
  }
  .single .proof span {
    display: none;
  }
  .single ~ .process {
    margin-top: 18px;
    padding-top: 8px;
    border-top-width: 4px;
  }
  .single ~ .process .process-head {
    font-size: 26px;
    margin-bottom: 8px;
  }
  .single ~ .process ol {
    row-gap: 10px;
  }
  .single ~ .process .n {
    font-size: 34px;
  }
  .single ~ .process h4 {
    font-size: 17px;
  }
}
</style>
