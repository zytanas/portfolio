<template>
  <SiteNav />
  <main id="main" class="cs" :style="{ '--c1': p.accent[0], '--c2': p.accent[1] }">
    <div class="glow" aria-hidden="true"></div>

    <header class="head">
      <a class="back" href="/#work-vibeteams">
        <ArrowLeft :size="16" aria-hidden="true" />All work
      </a>
      <p class="cat">{{ p.category }}</p>
      <h1 class="title">{{ p.name }}</h1>
      <p class="tagline serif">{{ p.study.tagline }}</p>
    </header>

    <dl class="facts glass">
      <div v-for="m in p.study.meta" :key="m.label">
        <dt>{{ m.label }}</dt>
        <dd>{{ m.value }}</dd>
      </div>
    </dl>

    <figure class="shot-frame glass">
      <div class="frame">
        <ProjectShot :image="p.image" :accent="p.accent" eager />
      </div>
    </figure>

    <article class="body">
      <section v-for="b in p.study.beats" :key="b.label" class="beat">
        <h2>
          {{ b.label
          }}<template v-if="b.kicker"
            ><span class="kicker serif"> — {{ b.kicker }}</span></template
          >
        </h2>
        <p v-if="b.body">{{ b.body }}</p>
        <ul v-if="b.items" class="items">
          <li v-for="it in b.items" :key="it.lead">
            <b>{{ it.lead }}.</b> {{ it.body }}
          </li>
        </ul>
      </section>

      <section class="result glass">
        <h2>The result</h2>
        <p>{{ p.outcome.body }}</p>
        <a class="btn glass" :href="p.site" target="_blank" rel="noopener noreferrer">
          Visit {{ siteHost }}<ArrowUpRight :size="16" aria-hidden="true" />
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </section>
    </article>
  </main>
  <SiteFooter />
</template>

<script setup>
import { ArrowLeft, ArrowUpRight } from 'lucide-vue-next'
import SiteNav from '../components/SiteNav.vue'
import SiteFooter from '../components/SiteFooter.vue'
import ProjectShot from '../components/ProjectShot.vue'
import { projects } from '../data/projects'
import { usePageMeta } from '../composables/usePageMeta'

/* The VibeTeams case study, from the Deep Dive copy in projects.js. */
const p = projects.find((x) => x.slug === 'vibeteams')
const siteHost = p.site.replace(/^https?:\/\//, '').replace(/\/$/, '')

usePageMeta({
  title: 'VibeTeams case study',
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
  padding: calc(var(--nav-h) + 9vh) var(--pad) 14vh;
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
.cat {
  margin: 4vh 0 0;
  font-family: var(--mono);
  font-size: 11.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--blue-2);
}
.title {
  margin: 12px 0 0;
  font-size: clamp(56px, 11vw, 180px);
  font-weight: 900;
  letter-spacing: -0.06em;
  line-height: 0.86;
}
.tagline {
  margin: 18px 0 0;
  font-size: clamp(22px, 2.6vw, 38px);
  line-height: 1.15;
  color: #d3d3d9;
  max-width: 26ch;
}

.facts {
  margin: 6vh 0 0;
  padding: clamp(18px, 2vw, 26px) clamp(20px, 2.4vw, 32px);
  border-radius: 20px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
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
  font-family: var(--mono);
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.shot-frame {
  margin: 5vh 0 0;
  padding: 10px;
  border-radius: 24px;
}
.frame {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 16px;
  overflow: hidden;
}

.body {
  max-width: 68ch;
  margin: 10vh auto 0;
}
.beat + .beat {
  margin-top: 7vh;
}
.beat h2,
.result h2 {
  margin: 0;
  font-size: clamp(26px, 2.8vw, 40px);
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.05;
}
.kicker {
  font-size: 1.02em;
  color: var(--blue-2);
  letter-spacing: -0.01em;
}
.beat p,
.items li,
.result p {
  font-size: clamp(16px, 1.2vw, 18.5px);
  line-height: 1.65;
  color: #cfcfd5;
}
.beat p {
  margin: 18px 0 0;
}
.items {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 14px;
}
.items li {
  padding-left: 18px;
  border-left: 2px solid var(--blue);
}
.items b {
  color: var(--ink);
}
.result {
  margin-top: 9vh;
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

@media (max-width: 720px) {
  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
