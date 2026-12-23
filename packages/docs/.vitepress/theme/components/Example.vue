<script setup lang="ts">
import { getComponent } from '../../data/registry';
import Demo from './Demo.vue';

/** One example from a component page, for use in a guide. */
const props = defineProps<{ component: string; id: string }>();
const source = getComponent(props.component)?.demos.find((demo) => demo.id === props.id);
if (!source) throw new Error(`No example "${props.id}" for "${props.component}"`);
// The guide introduces it, so leave the title and description out.
const demo = { ...source, title: undefined, description: undefined };
</script>

<template>
  <Demo :demo="demo" />
</template>
