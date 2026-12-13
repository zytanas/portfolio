<template>
  <!-- The homepage is one edition of the paper. Page order and anchors come
       from data/edition.js; every word on the pages comes from data/*. -->
  <FlipBook :pages="HOME_PAGES" :title="`${MASTHEAD} — ${SITE_NAME}`">
    <PaperPage v-for="page in HOME_PAGES" :key="page.id" v-bind="page" :bare="page.id === 'top'">
      <FrontPage v-if="page.id === 'top'" />
      <WhatIDo v-else-if="page.id === 'skills'" />
      <CaseStudies v-else-if="page.id === 'work'" />
      <LongRead v-else-if="lead && page.id === lead.slug" :project="lead" />
      <TheRecord v-else-if="page.id === 'experience'" />
      <Toolbox v-else-if="page.id === 'stack'" />
      <Letters v-else-if="page.id === 'recommendations'" />
      <Classifieds v-else-if="page.id === 'contact'" />
    </PaperPage>
  </FlipBook>
</template>

<script setup>
import FlipBook from '../components/paper/FlipBook.vue'
import PaperPage from '../components/paper/PaperPage.vue'
import FrontPage from '../sections/FrontPage.vue'
import WhatIDo from '../sections/WhatIDo.vue'
import CaseStudies from '../sections/CaseStudies.vue'
import LongRead from '../sections/LongRead.vue'
import TheRecord from '../sections/TheRecord.vue'
import Toolbox from '../sections/Toolbox.vue'
import Letters from '../sections/Letters.vue'
import Classifieds from '../sections/Classifieds.vue'
import { HOME_PAGES, lead } from '../data/edition'
import { MASTHEAD, SITE_NAME } from '../data/site'
import { usePageMeta } from '../composables/usePageMeta'

// No `title` — the homepage carries the full site title on its own rather than
// reading "Home — Julia Almoite".
usePageMeta({ path: '/' })
</script>
