<template>
  <div id="app">
    <InterviewApp />
  </div>
</template>

<script setup lang="ts">
import InterviewApp from './components/InterviewApp.vue'
</script>

<style>
#app {
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  margin: 0;
  padding: 0;
}
</style>
