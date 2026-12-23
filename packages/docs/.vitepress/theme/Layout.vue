<script setup lang="ts">
import DefaultTheme from 'vitepress/theme-without-fonts';
import PageActions from './components/PageActions.vue';

const { Layout } = DefaultTheme;
</script>

<template>
  <Layout>
    <template #aside-outline-after><PageActions /></template>
  </Layout>
</template>
