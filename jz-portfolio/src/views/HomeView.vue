<template>
  <!-- The homepage is one edition of the paper. Page order and anchors come
       from data/edition.js; every word on the pages comes from data/*. -->
  <FlipBook
    v-slot="{ swipe }"
    :pages="HOME_PAGES"
    :sheets="PHONE_SHEETS"
    :title="`${MASTHEAD} — ${SITE_NAME}`"
  >
    <!-- On a phone, after mount, the pages are set as the phone's sheets
         (data/edition.js → PHONE_SHEETS): the long pages split across two
         or three, each sheet printing its `part`. Prerendered, and on a
         desktop or tablet, one sheet per page as before. -->
    <PaperPage
      v-for="sheet in swipe ? PHONE_SHEETS : HOME_PAGES"
      :id="sheet.id"
      :key="sheet.id"
      :label="sheet.label"
      :part="sheet.part || 0"
      :parts="sheet.parts || 1"
    >
      <FrontPage v-if="pageOf(sheet) === 'top'" />
      <WhatIDo v-else-if="pageOf(sheet) === 'skills'" :part="partOf(sheet, swipe)" />
      <CaseStudies v-else-if="pageOf(sheet) === 'work'" :part="partOf(sheet, swipe)" />
      <LongRead v-else-if="lead && pageOf(sheet) === lead.slug" :project="lead" />
      <Experience v-else-if="pageOf(sheet) === 'experience'" />
      <Toolbox v-else-if="pageOf(sheet) === 'stack'" />
      <Letters v-else-if="pageOf(sheet) === 'recommendations'" :part="partOf(sheet, swipe)" />
      <Classifieds v-else-if="pageOf(sheet) === 'contact'" />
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
import Experience from '../sections/Experience.vue'
import Toolbox from '../sections/Toolbox.vue'
import Letters from '../sections/Letters.vue'
import Classifieds from '../sections/Classifieds.vue'
import { HOME_PAGES, PHONE_SHEETS, lead } from '../data/edition'
import { MASTHEAD, SITE_NAME } from '../data/site'
import { usePageMeta } from '../composables/usePageMeta'

// No `title` — the homepage carries the full site title on its own rather than
// reading "Home — Julia Almoite".
usePageMeta({ path: '/' })

/* A phone sheet names its page; a desktop page is its own. */
const pageOf = (sheet) => sheet.page || sheet.id
/* Which part of a split page a sheet prints; -1 is the whole page. */
const partOf = (sheet, swipe) => (swipe && sheet.parts > 1 ? sheet.part : -1)
</script>
