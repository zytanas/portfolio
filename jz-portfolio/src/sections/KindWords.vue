<template>
  <section id="recs" class="recs" aria-labelledby="recs-title">
    <!-- The old /recommendation page and #recommendations links land here. -->
    <span id="recommendations" aria-hidden="true"></span>
    <div class="head">
      <h2 id="recs-title" class="h2 rv">Kind words</h2>
      <p class="dek rv">{{ RECS_DEK }}</p>
    </div>

    <!-- Each card sticks a little lower than the one before, so they stack
         as you scroll; the loop shrinks and dims the ones underneath. -->
    <ol class="stack">
      <li
        v-for="(r, i) in recommendations"
        :key="r.name"
        :ref="(el) => (cardEls[i] = el)"
        class="rec glass"
        :style="{ '--i': i }"
      >
        <figure>
          <p class="ix">{{ pad(i + 1) }} / {{ pad(recommendations.length) }}</p>
          <blockquote :id="`rec-${i}`">
            <p>
              {{ r.excerpt && collapsible && !open[i] ? r.excerpt : r.quote }}
            </p>
          </blockquote>
          <button
            v-if="r.excerpt && collapsible"
            type="button"
            class="more"
            :aria-expanded="open[i] ? 'true' : 'false'"
            :aria-controls="`rec-${i}`"
            @click="open[i] = !open[i]"
          >
            {{ open[i] ? 'Show less' : 'Read full recommendation' }}
            <ChevronDown :size="16" aria-hidden="true" class="chev" :class="{ up: open[i] }" />
          </button>
          <figcaption class="who">
            <span class="av" aria-hidden="true">{{ initials(r.name) }}</span>
            <span class="id">
              <b>{{ r.name }}</b>
              <span class="role">{{ r.title }} · {{ r.company }}</span>
            </span>
          </figcaption>
        </figure>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
import { recommendations, RECS_DEK, initials } from '../data/recommendations'
import { useScrollScene, clamp } from '../composables/useScrollScenes'

const pad = (n) => String(n).padStart(2, '0')

/* The prerendered page prints every recommendation in full, so it reads
   completely with no JavaScript. Once the app is running, long ones fold to
   their excerpt behind a button. */
const collapsible = ref(false)
const open = reactive(recommendations.map(() => false))
onMounted(() => (collapsible.value = true))

const cardEls = []

useScrollScene(() => {
  const last = cardEls.map(() => '')
  return {
    el: cardEls[0]?.parentElement,
    update({ H }) {
      for (let i = 0; i < cardEls.length - 1; i++) {
        const next = cardEls[i + 1]
        if (!next) continue
        const s = clamp((H * 0.95 - next.getBoundingClientRect().top) / (H * 0.8)).toFixed(3)
        if (s !== last[i]) {
          cardEls[i].style.setProperty('--s', s)
          last[i] = s
        }
      }
    },
    reset() {
      for (const el of cardEls) el?.style.removeProperty('--s')
      last.fill('')
    },
  }
})
</script>

<style scoped>
.recs {
  padding: 14vh var(--pad) 10vh;
  max-width: 1180px;
  margin: 0 auto;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin-bottom: 8vh;
}
.dek {
  margin: 0;
  max-width: 30ch;
  color: var(--mute);
  font-size: clamp(14px, 1.1vw, 16px);
  line-height: 1.5;
}
.stack {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
}
.rec {
  margin-bottom: 6vh;
  border-radius: 26px;
  padding: clamp(22px, 3.6vw, 52px);
  background: linear-gradient(140deg, rgba(26, 28, 36, 0.86), rgba(14, 15, 20, 0.92));
}
.rec:last-child {
  margin-bottom: 0;
}
/* Sticky stacking only when motion is allowed: with reduced motion the cards
   are a plain list. */
figure {
  position: relative;
  margin: 0;
}
.ix {
  margin: 0;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--blue-2);
  letter-spacing: 0.08em;
}
blockquote {
  margin: 14px 0 0;
}
blockquote p {
  margin: 0;
  font-size: clamp(19px, 2.2vw, 32px);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.22;
  text-wrap: pretty;
}
.more {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  margin-top: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--blue-2);
  border-radius: 6px;
}
.more:hover {
  color: var(--ink);
}
.more:focus-visible {
  outline: 2px solid var(--blue-2);
  outline-offset: 3px;
}
.chev {
  transition: transform 0.3s var(--ease);
}
.chev.up {
  transform: rotate(180deg);
}
.who {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: clamp(18px, 2.6vw, 30px);
}
.av {
  flex: none;
  width: clamp(42px, 4vw, 52px);
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: clamp(14px, 1.2vw, 16px);
  background: linear-gradient(140deg, rgba(125, 179, 245, 0.35), rgba(37, 86, 179, 0.25));
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
.id b {
  display: block;
  font-size: clamp(15px, 1.2vw, 17px);
}
.role {
  display: block;
  margin-top: 3px;
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--mute);
}

@media (max-width: 720px) {
  .head {
    flex-direction: column;
    align-items: flex-start;
  }
  .rec {
    border-radius: 20px;
  }
}
</style>

<!-- Rules keyed to a class on <html> (.scenes, .motion, .ready). Unscoped,
     because Vue's scoped :global(.x) .y compiles to a bare .x; every selector
     here starts from this section's root class instead, so none can leak. -->
<style>
.scenes .recs .rec {
  position: sticky;
  top: calc(var(--nav-h) + 6vh + var(--i) * 16px);
  margin-bottom: 10vh;
  transform-origin: 50% 0;
  transform: scale(calc(1 - var(--s, 0) * 0.06));
  filter: brightness(calc(1 - var(--s, 0) * 0.45));
}
.scenes .recs .rec:last-child {
  margin-bottom: 0;
}
@media (max-width: 720px) {
  .scenes .recs .rec {
    top: calc(var(--nav-h) + 3vh + var(--i) * 10px);
  }
}
</style>
