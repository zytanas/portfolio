<template>
  <a class="skip" href="#main">Skip to content</a>
  <!-- Film grain over everything, above the content and below nothing.
       Decorative, and it never takes a pointer event. -->
  <div class="grain" aria-hidden="true"></div>
  <router-view />
</template>
