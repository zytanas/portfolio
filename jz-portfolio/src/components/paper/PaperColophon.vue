<template>
  <!-- The last line of every edition. The full legal name, where a copyright
       line is the natural place for it. -->
  <footer class="colophon">
    <span>© {{ year }} {{ FULL_NAME }} · press <b>T</b> for the night edition</span>
    <InkPicker />
  </footer>
</template>

<script setup>
import InkPicker from '../InkPicker.vue'
import { FULL_NAME } from '../../data/site'

const year = new Date().getFullYear()
</script>

<style scoped>
.colophon {
  margin-top: 22px;
  border-top: 3px double var(--border);
  padding-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font: 10.5px var(--font-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-dim);
}
.colophon b {
  color: var(--text);
  font-weight: 500;
}
</style>
