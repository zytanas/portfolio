<template>
  <SectionHead title="The record" />

  <ol class="dispatches">
    <li v-for="job in roles" :key="job.role + job.org" class="dispatch">
      <p class="when">{{ job.period }}</p>
      <div>
        <p v-if="job.now" class="kicker red current">Current</p>
        <h3 class="hed m">{{ job.role }}</h3>
        <p v-if="job.clarifier" class="clarifier">{{ job.clarifier }}</p>
        <p class="where">{{ job.org }}</p>
        <div class="body">
          <p>{{ job.description }}</p>
        </div>
      </div>
    </li>
  </ol>

  <template v-if="schooling.length">
    <hr class="rule thick" />
    <p class="label edu-label">Education</p>
    <div v-for="item in schooling" :key="item.role" class="dispatch edu">
      <p class="when">{{ item.period }}</p>
      <div>
        <h3 class="hed m">{{ item.role }}</h3>
        <p class="where">{{ item.org }}</p>
        <div class="body">
          <p>{{ item.description }}</p>
        </div>
      </div>
    </div>
  </template>
</template>

<script setup>
import SectionHead from '../components/paper/SectionHead.vue'
import { experience } from '../data/experience'

const roles = experience.filter((e) => !e.education)
const schooling = experience.filter((e) => e.education)
</script>

<style scoped>
.dispatches {
  list-style: none;
  margin: 0;
  padding: 0;
}
.dispatch {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: 20px;
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
}
.dispatch:first-child {
  padding-top: 2px;
}
.when {
  font: 700 clamp(24px, 2.6vw, 34px) / 1 var(--font-display);
  text-transform: uppercase;
}
.current {
  margin-bottom: 6px;
}
.dispatch .hed {
  margin-bottom: 4px;
}
.clarifier {
  font: italic 14px var(--font-serif);
  color: var(--text-dim);
}
.where {
  font: 500 11px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 6px;
}
.dispatch .body p {
  max-width: 72ch;
}
.edu-label {
  margin-bottom: 2px;
}
.edu {
  border-bottom: 0;
}

@media (max-width: 720px) {
  .dispatch {
    grid-template-columns: 1fr;
    gap: 6px;
  }
}
</style>
