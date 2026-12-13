<template>
  <SectionHead title="What I do" note="Three disciplines, one desk." />

  <!-- Three columns under column rules. The bridge discipline (Design
       Systems) takes the centre column and heavier rules either side: it is
       the one that joins the other two. -->
  <div class="desk-cols">
    <article
      v-for="skill in ordered"
      :key="skill.title"
      class="desk-col"
      :class="{ bridge: skill.bridge }"
    >
      <p class="kicker" :class="{ red: skill.bridge }">{{ skill.eyebrow }}</p>
      <h3 class="hed l">{{ skill.title }}</h3>
      <div class="body">
        <p class="drop">{{ skill.description }}</p>
      </div>
    </article>
  </div>
</template>

<script setup>
import SectionHead from '../components/paper/SectionHead.vue'
import { skills } from '../data/skills'

const bridge = skills.find((s) => s.bridge)
const others = skills.filter((s) => !s.bridge)
const ordered = bridge ? [others[0], bridge, ...others.slice(1)].filter(Boolean) : skills
</script>

<style scoped>
.desk-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 6px;
}
.desk-col {
  padding: 4px 22px 0;
  border-left: 1px solid var(--border);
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
  border-left: 3px double var(--border);
  border-right: 3px double var(--border);
  padding-inline: 24px;
}
.desk-col.bridge + .desk-col {
  border-left: 0;
}

@media (max-width: 900px) {
  .desk-cols {
    grid-template-columns: 1fr;
  }
  .desk-col,
  .desk-col.bridge {
    padding: 16px 0 0;
    margin-top: 16px;
    border: 0;
    border-top: 1px solid var(--border);
  }
  .desk-col:first-child {
    padding-top: 0;
    margin-top: 0;
    border-top: 0;
  }
  .desk-col.bridge {
    border-top: 3px double var(--border);
    border-bottom: 3px double var(--border);
    padding-bottom: 16px;
  }
}
</style>
