<template>
  <footer class="foot">
    <span>© {{ year }} {{ FULL_NAME }}</span>
    <a class="top glass" href="/#top" aria-label="Back to top">
      <ArrowUp :size="18" aria-hidden="true" />
    </a>
  </footer>
</template>

<script setup>
import { ArrowUp } from 'lucide-vue-next'
import { FULL_NAME } from '../data/site'

// The build year. The site is rebuilt on every deploy, so it stays current.
const year = new Date().getFullYear()
</script>

<style scoped>
.foot {
  max-width: 1440px;
  margin: 0 auto;
  padding: 22px var(--pad) 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-top: 1px solid var(--line);
}
.top {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--ink);
  transition:
    transform 0.35s var(--ease),
    border-color 0.35s;
}
.top:hover {
  transform: translateY(-2px);
  border-color: rgba(125, 179, 245, 0.5);
}
</style>
