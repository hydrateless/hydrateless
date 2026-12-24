<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { componentCount, componentsByCategory } from '../../data/registry';
import { data as metrics } from '../../data/metrics.data';
import { data as enhancers } from '../../data/options.data';
import { thumbnails } from '../../data/thumbnails';
import type { ComponentDoc } from '../../data/types';
import { formatBytes } from '../lib/bytes';
import Icon from './Icon.vue';

const query = ref('');
const cssOnly = ref(false);

const matches = (component: ComponentDoc): boolean => {
  if (cssOnly.value && component.enhancer) return false;
  const needle = query.value.trim().toLowerCase();
  return (
    !needle ||
    [component.name, component.summary, component.category, component.native ?? '']
      .join(' ')
      .toLowerCase()
      .includes(needle)
  );
};

const groups = computed(() =>
  componentsByCategory()
    .map((group) => ({ ...group, items: group.items.filter(matches) }))
    .filter((group) => group.items.length > 0),
);
const shown = computed(() => groups.value.reduce((sum, { items }) => sum + items.length, 0));

const cost = ({ enhancer }: ComponentDoc): string =>
  enhancer ? `${formatBytes(metrics.js[enhancers[enhancer.fn].name])} optional JS` : 'CSS only';

function clear() {
  query.value = '';
  cssOnly.value = false;
}
</script>

<template>
  <div class="docs-gallery">
    <div class="docs-gallery-filter" role="search">
      <label class="docs-gallery-search">
        <Icon name="search" />
        <span class="docs-sr-only">Filter components</span>
        <input v-model="query" type="search" placeholder="Filter components" autocomplete="off" />
      </label>
      <label class="docs-gallery-toggle">
        <input v-model="cssOnly" type="checkbox" />
        CSS only
      </label>
      <p role="status">
        {{
          shown === componentCount
            ? `${componentCount} components`
            : `${shown} of ${componentCount}`
        }}
      </p>
    </div>

    <section v-for="group in groups" :key="group.category">
      <h2 :id="group.category.toLowerCase().replace(/[^a-z]+/g, '-')" tabindex="-1">
        {{ group.category }}
      </h2>
      <ul class="docs-gallery-grid">
        <li v-for="item in group.items" :key="item.slug" class="docs-gallery-card">
          <div
            class="docs-thumb docs-live"
            inert
            aria-hidden="true"
            v-html="thumbnails[item.slug]"
          />
          <h3 class="ignore-header">
            <a :href="withBase(`/components/${item.slug}`)">{{ item.name }}</a>
          </h3>
          <p>{{ item.summary }}</p>
          <small>{{ cost(item) }}</small>
        </li>
      </ul>
    </section>

    <div v-if="!shown" class="docs-gallery-empty">
      <p>No component matches that filter.</p>
      <button type="button" @click="clear">Show all components</button>
    </div>
  </div>
</template>
