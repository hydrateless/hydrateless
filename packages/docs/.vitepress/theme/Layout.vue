<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue';
import { useRoute } from 'vitepress';
import DefaultTheme from 'vitepress/theme-without-fonts';
import NotFound from './components/NotFound.vue';
import PageActions from './components/PageActions.vue';

const { Layout } = DefaultTheme;
const route = useRoute();

/** Keep the current page's entry visible in the sidebar's own scroll area. */
async function revealActiveLink() {
  await nextTick();
  const sidebar = document.querySelector<HTMLElement>('.VPSidebar');
  const link = sidebar?.querySelector<HTMLElement>('.is-active.is-link');
  if (!sidebar || !link) return;
  const area = sidebar.getBoundingClientRect();
  const { top, bottom } = link.getBoundingClientRect();
  if (top < area.top + 96 || bottom > area.bottom - 48) {
    sidebar.scrollTop += top - area.top - area.height / 2;
  }
}
onMounted(() => {
  void revealActiveLink();
  watch(() => route.path, revealActiveLink);
});
</script>

<template>
  <Layout>
    <template #aside-outline-after><PageActions /></template>
    <template #not-found><NotFound /></template>
  </Layout>
</template>
