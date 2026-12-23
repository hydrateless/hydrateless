<script setup lang="ts">
import { withBase } from 'vitepress';
import { data as enhancers } from '../../data/options.data';
import { allComponents } from '../../data/registry';
import { optionRows } from '../lib/options';
import { renderInline } from '../lib/inline';
import ApiTable from './ApiTable.vue';
import SectionHeading from './SectionHeading.vue';

const entries = Object.values(enhancers).map((enhancer) => ({
  enhancer,
  doc: allComponents.find((component) => component.enhancer?.fn === enhancer.fn),
}));
</script>

<template>
  <div>
    <template v-for="{ enhancer, doc } in entries" :key="enhancer.fn">
      <SectionHeading :id="enhancer.fn.toLowerCase()" :level="3">
        <code>{{ enhancer.fn }}</code>
      </SectionHeading>
      <p>
        Finds <code>{{ enhancer.selector }}</code
        >.
        <template v-if="doc">
          See <a :href="withBase(`/components/${doc.slug}`)">{{ doc.name }}</a> for markup and
          examples.
        </template>
      </p>
      <ApiTable
        :label="`${enhancer.fn} options`"
        :columns="['Option', 'Default', 'Description']"
        :rows="optionRows(enhancer)"
      />
      <ApiTable
        class="is-follow-up"
        :label="`${enhancer.fn} methods`"
        :columns="['Member of handle.api', 'Description']"
        :rows="enhancer.api"
      />
      <p v-for="event in doc?.events" :key="event.name" class="docs-event">
        <code>{{ event.name }}</code> <code>{{ event.detail }}</code
        ><br /><span v-html="renderInline(event.description)" />
      </p>
    </template>
  </div>
</template>
