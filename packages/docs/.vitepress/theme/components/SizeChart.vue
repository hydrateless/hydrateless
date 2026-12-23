<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { allComponents } from '../../data/registry';
import { data as enhancers } from '../../data/options.data';
import { formatBytes } from '../lib/bytes';

const props = defineProps<{ sizes: Record<string, number> }>();

const rows = computed(() =>
  allComponents
    .flatMap((component) => {
      const name = component.enhancer && enhancers[component.enhancer.fn].name;
      return name
        ? [{ slug: component.slug, label: component.name, bytes: props.sizes[name] }]
        : [];
    })
    .sort((a, b) => a.bytes - b.bytes),
);
const max = computed(() => Math.max(...rows.value.map((row) => row.bytes)));
</script>

<template>
  <!-- A real table: the bars are drawn behind the numbers they repeat. -->
  <table class="docs-sizes">
    <caption>
      JavaScript for each enhancer, minified and gzipped
    </caption>
    <thead class="docs-sr-only">
      <tr>
        <th scope="col">Component</th>
        <th scope="col">Size</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.slug">
        <th scope="row">
          <a :href="withBase(`/components/${row.slug}#javascript`)">{{ row.label }}</a>
        </th>
        <td>
          <span class="docs-sizes-bar" :style="{ inlineSize: `${(row.bytes / max) * 100}%` }" />
          <span>{{ formatBytes(row.bytes) }}</span>
        </td>
      </tr>
    </tbody>
  </table>
</template>
