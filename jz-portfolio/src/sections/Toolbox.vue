<template>
  <SectionHead title="Stack" />

  <!-- The number is derived from stack.js, never typed in. -->
  <h3 class="hed xl tb-hed">
    <span class="tb-n">{{ stackTotal }}</span> tools in circulation
  </h3>

  <div class="groups">
    <section
      v-for="group in stack"
      :key="group.label"
      class="group"
      :aria-labelledby="`tb-${group.cat}`"
    >
      <header class="group-head">
        <h4 :id="`tb-${group.cat}`" class="hed l">{{ group.label }}</h4>
        <p class="count">{{ group.items.length }} listed</p>
      </header>
      <p v-if="group.use" class="use">{{ group.use }}</p>
      <ol class="tools">
        <li v-for="(tool, i) in group.items" :key="tool">
          <span class="no" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          {{ tool }}
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup>
import SectionHead from '../components/paper/SectionHead.vue'
import { stack, stackTotal } from '../data/stack'
</script>

<style scoped>
.tb-hed {
  margin: 0 0 clamp(18px, 3vh, 36px);
}
/* The spread's red block: the count, as a solid red tab. */
.tb-n {
  display: inline-block;
  background: var(--accent);
  color: var(--on-accent);
  padding: 0 0.12em;
}
.groups {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.group {
  padding: 0 var(--gutter);
  border-left: 1px solid var(--rule);
}
.group:first-child {
  padding-left: 0;
  border-left: 0;
}
.group:last-child {
  padding-right: 0;
}
.group-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  border-bottom: 4px solid var(--rule-strong);
  padding-bottom: 6px;
}
.count {
  font: 500 12px var(--font-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-dim);
  white-space: nowrap;
}
.use {
  font: italic 400 clamp(17px, 1.3vw, 20px) / 1.35 var(--font-serif);
  color: var(--text-dim);
  padding: 10px 0 12px;
  border-bottom: 1px solid var(--rule-faint);
}
.tools {
  list-style: none;
  margin: 0;
  padding: 0;
}
.tools li {
  display: flex;
  align-items: baseline;
  gap: 14px;
  padding: clamp(6px, 1vh, 10px) 0;
  border-bottom: 1px dotted var(--rule-faint);
  font: 400 clamp(22px, 1.9vw, 32px) / 1.15 var(--font-serif);
}
.no {
  flex: none;
  width: 2em;
  font: 500 12px var(--font-mono);
  color: var(--text-faint);
}

/* ---- tablet: two columns, the third group wraps under ---- */
@media (max-width: 1199.98px) {
  .groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 28px;
  }
  .group,
  .group:first-child,
  .group:last-child {
    padding: 0;
    border: 0;
  }
  .group:nth-child(even) {
    padding-left: var(--gutter);
    border-left: 1px solid var(--rule);
  }
  .group:nth-child(odd) {
    padding-right: var(--gutter);
  }
}
/* ---- phone: each group its purpose, then its tools two by two ---- */
@media (max-width: 767.98px), (max-height: 500px) and (pointer: coarse) {
  .tb-hed {
    font-size: clamp(34px, 10.5vw, 46px);
  }
  .groups {
    grid-template-columns: 1fr;
    row-gap: 22px;
  }
  .group-head .hed.l {
    font-size: 28px;
  }
  .use {
    font-size: 16px;
    padding: 6px 0 8px;
  }
  .tools {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 14px;
  }
  .tools li {
    min-width: 0;
    gap: 8px;
    padding: 6px 0;
    font-size: 18px;
    overflow-wrap: anywhere;
  }
  .no {
    width: auto;
  }
  .group:nth-child(even),
  .group:nth-child(odd) {
    padding: 0;
    border: 0;
  }
}
</style>
