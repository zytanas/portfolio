<template>
  <!-- One floating glass pill at every width. On a phone the name folds into
       the mark (still read out) and the four links stay. No menu button. -->
  <nav class="nav glass" aria-label="Primary">
    <a href="/#top" class="brand">
      <img class="mark" :src="logo" alt="" width="390" height="160" decoding="async" />
      <span class="name">{{ SITE_NAME }}</span>
    </a>
    <ul>
      <li v-for="l in LINKS" :key="l.id">
        <a :href="`/#${l.id}`">{{ l.label }}</a>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import logo from '../assets/images/jzoa-logo.webp'
import { SITE_NAME } from '../data/site'

/* Plain links to /#id rather than RouterLinks. On the homepage they are
   same-document fragment links, which the browser scrolls natively (smoothly,
   and honouring scroll-margin-top) and which work before hydration. From the
   case study they load the homepage at that anchor. */
const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'recs', label: 'Kind words' },
  { id: 'contact', label: 'Contact' },
]
</script>

<style scoped>
.nav {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 60;
  width: min(1100px, calc(100% - 2 * var(--pad)));
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 6px 6px 6px 14px;
  border-radius: 99px;
  font-family: var(--mono);
  font-size: 11.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #a9a9b0;
  /* A darker fill than the other glass: the nav floats over the hero's
     spotlight beam and has to stay readable on it. */
  background: linear-gradient(140deg, rgba(36, 36, 42, 0.78), rgba(12, 12, 16, 0.7));
}
.brand {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 40px;
  color: var(--ink);
  white-space: nowrap;
  border-radius: 99px;
}
.mark {
  display: block;
  height: 18px;
  width: auto;
}
ul {
  display: flex;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}
ul a {
  display: flex;
  align-items: center;
  min-height: 40px;
  padding: 0 clamp(9px, 1.2vw, 16px);
  border-radius: 99px;
  white-space: nowrap;
  transition:
    background-color 0.25s,
    color 0.25s;
}
ul a:hover {
  color: var(--ink);
  background: rgba(255, 255, 255, 0.08);
}

@media (max-width: 720px) {
  .nav {
    top: 10px;
    width: calc(100% - 20px);
    padding: 4px 4px 4px 12px;
    gap: 6px;
    font-size: 10.5px;
    letter-spacing: 0.03em;
  }
  /* the name is read out, just not printed beside the mark */
  .name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
  .mark {
    height: 15px;
  }
  ul a {
    padding: 0 8px;
  }
}
@media (max-width: 360px) {
  ul a {
    padding: 0 6px;
  }
  .nav {
    font-size: 10px;
    letter-spacing: 0;
  }
}
</style>
