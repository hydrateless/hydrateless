<script setup lang="ts">
import { withBase } from 'vitepress';
</script>

<template>
  <div class="docs-missing">
    <svg viewBox="0 0 64 94" width="72" height="106" aria-hidden="true">
      <path
        d="M32 3c5 18 15 33 23 49a26 26 0 1 1-46 0C17 36 27 21 32 3Z"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-dasharray="5 6"
        stroke-linecap="round"
      />
    </svg>
    <h1>This page has dried up</h1>
    <p>The link may be old, or the address may have a typo.</p>
    <p class="docs-missing-links">
      <a :href="withBase('/')">Home</a>
      <a :href="withBase('/guide/getting-started')">Getting started</a>
      <a :href="withBase('/components/')">All components</a>
    </p>
  </div>
</template>
