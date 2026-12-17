<template>
  <SiteNav />
  <main id="main" class="cs" :style="{ '--c1': p.accent[0], '--c2': p.accent[1] }">
    <div class="glow" aria-hidden="true"></div>

    <header class="head">
      <a class="back" href="/#work"><ArrowLeft :size="16" aria-hidden="true" />All work</a>
      <h1 class="title">{{ p.name }}</h1>
      <div class="sub">
        <p class="tagline serif">{{ p.study.tagline }}</p>
        <a class="btn glass" :href="p.site" target="_blank" rel="noopener">
          Visit {{ siteHost }}<ArrowUpRight :size="16" aria-hidden="true" />
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>
      <dl class="facts glass">
        <div v-for="m in p.study.meta" :key="m.label">
          <dt>{{ m.label }}</dt>
          <dd>{{ m.value }}</dd>
        </div>
      </dl>
    </header>

    <figure class="lead glass">
      <CaseShot :shot="shots.room" eager @open="(el) => show(0, el)" />
    </figure>

    <article class="story">
      <section class="prose">
        <h2>{{ problem.label }}</h2>
        <p>{{ problem.body }}</p>
      </section>

      <section class="decision">
        <h2 class="prose">
          {{ decision.label }}
          <span class="kicker serif">{{ decision.kicker }}</span>
        </h2>
        <blockquote class="pull serif">
          <p>{{ p.quote }}</p>
        </blockquote>
        <p class="prose">{{ decision.body }}</p>
        <figure class="zoom glass reveal">
          <CaseShot :shot="shots.roomZoom" @open="(el) => show(0, el)" />
        </figure>
      </section>

      <section class="support">
        <h2 class="prose">{{ support.label }}</h2>
        <div v-for="(it, i) in support.items" :key="it.lead" class="split" :class="{ flip: i % 2 }">
          <div class="split-text">
            <h3>{{ it.lead }}</h3>
            <p>{{ it.body }}</p>
          </div>
          <figure class="split-shot glass reveal">
            <CaseShot :shot="supportShots[i]" @open="(el) => show(i + 1, el)" />
          </figure>
        </div>
      </section>

      <section class="prose">
        <h2>{{ owning.label }}</h2>
        <p>{{ owning.body }}</p>
      </section>

      <section class="result glass">
        <h2>The result</h2>
        <p>{{ p.outcome.body }}</p>
        <a class="btn glass" :href="p.site" target="_blank" rel="noopener">
          Visit {{ siteHost }}<ArrowUpRight :size="16" aria-hidden="true" />
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </section>
    </article>

    <a class="next glass" :href="`/#work-${next.slug}`">
      <span class="next-text">
        <span class="next-label">Next project</span>
        <span class="next-name">{{ next.name }}</span>
      </span>
      <span class="next-thumb">
        <ProjectShot :image="next.image" :accent="next.accent" />
      </span>
      <ArrowRight class="next-arrow" :size="22" aria-hidden="true" />
    </a>

    <ShotLightbox ref="lightbox" :shots="gallery" />
  </main>
  <SiteFooter />
</template>

<script setup>
import { ref } from 'vue'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next'
import SiteNav from '../components/SiteNav.vue'
import SiteFooter from '../components/SiteFooter.vue'
import ProjectShot from '../components/ProjectShot.vue'
import CaseShot from '../components/CaseShot.vue'
import ShotLightbox from '../components/ShotLightbox.vue'
import { projects } from '../data/projects'
import { usePageMeta } from '../composables/usePageMeta'

/* The VibeTeams case study, from the Deep Dive copy in projects.js. */
const i = projects.findIndex((x) => x.slug === 'vibeteams')
const p = projects[i]
const next = projects[(i + 1) % projects.length]
const siteHost = p.site.replace(/^https?:\/\//, '').replace(/\/$/, '')

const beat = (label) => p.study.beats.find((b) => b.label === label)
const problem = beat('Problem')
const decision = beat('The key decision')
const owning = beat('Owning both ends')
const support = beat('Supporting decisions')

const shots = p.study.shots
const supportShots = [shots.creator, shots.dashboard]
// The lightbox steps through these three, in page order.
const gallery = [shots.room, shots.creator, shots.dashboard]

const lightbox = ref(null)
const show = (n, el) => lightbox.value.open(n, el)

usePageMeta({
  title: `${p.name} case study`,
  description: p.description,
  path: '/work/vibeteams',
})
</script>

<style scoped>
.cs {
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  max-width: 1180px;
  margin: 0 auto;
  padding: calc(var(--nav-h) + 7vh) var(--pad) 12vh;
}
.glow {
  position: absolute;
  right: -10%;
  top: 4vh;
  width: 70vw;
  height: 70vw;
  max-height: 900px;
  border-radius: 50%;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(closest-side, var(--c1), var(--c2) 45%, transparent 72%);
  filter: blur(70px);
  opacity: 0.32;
}

/* ---------- header ---------- */
.back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  font-size: 14px;
  font-weight: 600;
  color: var(--mute);
  transition: color 0.25s;
}
.back:hover {
  color: var(--ink);
}
.title {
  margin: 3vh 0 0;
  font-size: clamp(56px, 11vw, 180px);
  font-weight: 900;
  letter-spacing: -0.06em;
  line-height: 0.86;
}
.sub {
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px 32px;
}
.tagline {
  margin: 0;
  font-size: clamp(22px, 2.6vw, 38px);
  line-height: 1.15;
  color: #d3d3d9;
  max-width: 26ch;
}

.facts {
  margin: 5vh 0 0;
  padding: clamp(18px, 2vw, 26px) clamp(20px, 2.4vw, 32px);
  border-radius: 20px;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, auto));
  justify-content: space-between;
  gap: 18px 28px;
}
.facts div {
  position: relative;
}
.facts dt {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--mute);
}
.facts dd {
  margin: 6px 0 0;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

/* ---------- screenshot frames ---------- */
.lead,
.zoom,
.split-shot {
  margin: 0;
  padding: 8px;
  border-radius: 22px;
}
.lead :deep(.open),
.zoom :deep(.open),
.split-shot :deep(.open) {
  border-radius: 15px;
}
.lead {
  margin-top: 5vh;
}

/* A gentle rise as each image scrolls in. Visible by default; only where the
   animation can follow the image's own scroll position, and only with motion
   allowed, does it start faded. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: shot-in linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 24%;
    }
  }
}
@keyframes shot-in {
  from {
    opacity: 0.25;
    transform: translateY(28px) scale(0.985);
  }
}

/* ---------- the story ---------- */
.story {
  margin-top: 12vh;
  display: grid;
  gap: 13vh;
}
.prose {
  width: 100%;
  max-width: 68ch;
  margin-inline: auto;
}
.story h2 {
  margin-block: 0;
  font-size: clamp(28px, 3vw, 42px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
}
.story p,
.story h3 {
  font-size: clamp(16px, 1.2vw, 18.5px);
  line-height: 1.65;
  color: #cfcfd5;
}
/* Block margins only: `.prose` centres with margin-inline, and a `margin`
   shorthand here would out-rank it. */
.story p {
  margin-top: 18px;
  margin-bottom: 0;
}

/* The key decision: the one loud moment on the page. */
.kicker {
  display: block;
  margin-top: 8px;
  font-weight: 400;
  font-size: 1.02em;
  letter-spacing: -0.01em;
  color: var(--blue-2);
}
.decision {
  display: grid;
  gap: 0;
}
.pull {
  margin: clamp(36px, 6vh, 64px) auto clamp(28px, 5vh, 52px);
  max-width: 1000px;
  padding-left: clamp(20px, 3vw, 40px);
  border-left: 3px solid var(--blue);
}
.story .pull p {
  margin: 0;
  font-size: clamp(30px, 4.4vw, 62px);
  line-height: 1.08;
  color: var(--ink);
  text-wrap: balance;
}
.zoom {
  margin-top: clamp(32px, 6vh, 56px);
}

/* Supporting decisions: text and image side by side, alternating. */
.split {
  margin-top: clamp(36px, 7vh, 72px);
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: center;
  gap: clamp(28px, 5vw, 72px);
}
.split.flip {
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
}
.split.flip .split-text {
  order: 2;
}
.split-text h3 {
  margin: 0;
  font-size: clamp(20px, 1.7vw, 24px);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: var(--ink);
}
.split-text p {
  margin-top: 12px;
  padding-left: 16px;
  border-left: 2px solid var(--blue);
}

.result {
  width: 100%;
  max-width: 68ch;
  margin-inline: auto;
  padding: clamp(22px, 3vw, 40px);
  border-radius: 24px;
}
.result h2,
.result p,
.result .btn {
  position: relative;
}
.result p {
  margin: 14px 0 22px;
}

/* ---------- next project ---------- */
.next {
  margin: 13vh auto 0;
  max-width: 68ch;
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(120px, 22vw, 220px) auto;
  align-items: center;
  gap: clamp(16px, 2.4vw, 28px);
  padding: 12px clamp(16px, 2vw, 24px) 12px clamp(20px, 2.4vw, 28px);
  border-radius: 22px;
  transition: border-color 0.35s;
}
.next:hover {
  border-color: rgba(125, 179, 245, 0.5);
}
.next-text {
  position: relative;
  display: grid;
  gap: 4px;
}
.next-label {
  font-size: 14px;
  color: var(--mute);
}
.next-name {
  font-size: clamp(24px, 2.6vw, 34px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
}
.next-thumb {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 12px;
  overflow: hidden;
}
.next-arrow {
  position: relative;
  color: var(--blue-2);
  transition: transform 0.35s var(--ease);
}
.next:hover .next-arrow {
  transform: translateX(4px);
}

/* ---------- smaller screens ---------- */
@media (max-width: 960px) {
  .facts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .split,
  .split.flip {
    grid-template-columns: minmax(0, 1fr);
  }
  .split.flip .split-text {
    order: 0;
  }
}
@media (max-width: 560px) {
  /* At phone width the zoom's text is too small to read; the lead image above
     already shows the same screen. */
  .zoom {
    display: none;
  }
  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .next {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .next-thumb {
    grid-column: 1 / -1;
    grid-row: 1;
  }
}
</style>
