<script setup lang="ts">
withDefaults(defineProps<{ id: string; level?: 2 | 3 }>(), { level: 2 });
</script>

<template>
  <!-- Matches the markup VitePress renders for Markdown headings, so the page
       outline, permalinks, and in-page navigation treat them alike. -->
  <component :is="`h${level}`" :id="id" tabindex="-1">
    <slot />
    <a class="header-anchor" :href="`#${id}`" :aria-label="`Permalink to this section (${id})`"
      >&#8203;</a
    >
  </component>
</template>
