<template>
  <SectionHead title="The toolbox" />

  <!-- The number is derived from stack.js, never typed in. -->
  <h3 class="hed l tb-hed">{{ stackTotal }} tools in circulation</h3>

  <div class="tables">
    <table v-for="group in stack" :key="group.label" class="listing">
      <caption>
        {{
          group.label
        }}
        <span>{{ group.items.length }} listed</span>
      </caption>
      <thead>
        <tr>
          <th scope="col">No.</th>
          <th scope="col">Tool</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(tool, i) in group.items" :key="tool">
          <td>{{ String(i + 1).padStart(2, '0') }}</td>
          <td>{{ tool }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import SectionHead from '../components/paper/SectionHead.vue'
import { stack, stackTotal } from '../data/stack'
</script>

<style scoped>
.tb-hed {
  margin: 4px 0 16px;
}
.tables {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
}
.listing {
  width: 100%;
  border-collapse: collapse;
  font: 400 13px var(--font-mono);
}
.tables > .listing {
  padding: 0;
}
.tables > .listing + .listing {
  border-left: 1px solid var(--border);
}
caption {
  caption-side: top;
  text-align: left;
  font: 700 22px var(--font-display);
  text-transform: uppercase;
  padding: 0 14px 6px;
}
caption span {
  display: block;
  font: 500 10px var(--font-mono);
  letter-spacing: 0.12em;
  color: var(--text-dim);
  margin-top: 4px;
}
th {
  font: 500 9.5px var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-align: left;
  border-top: 2px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 5px 14px;
}
td {
  padding: 7px 14px;
  border-bottom: 1px dotted var(--border-soft);
}
td:first-child {
  width: 3.5em;
  color: var(--text-faint);
}
td:last-child {
  font: 400 16px var(--font-serif);
}
tbody tr:hover td {
  background: color-mix(in srgb, var(--text) 5%, transparent);
}

@media (max-width: 900px) {
  .tables {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .tables > .listing + .listing {
    border-left: 0;
  }
  caption,
  th,
  td {
    padding-inline: 0;
  }
}
</style>
