<script setup lang="ts">
import { withBase } from 'vitepress';
import { allComponents } from '../../data/registry';
import ApiTable from './ApiTable.vue';
import SectionHeading from './SectionHeading.vue';

const components = allComponents.filter((doc) => doc.keyboard?.length);
</script>

<template>
  <div>
    <template v-for="doc in components" :key="doc.slug">
      <SectionHeading :id="`keys-${doc.slug}`" :level="3">
        <a :href="withBase(`/components/${doc.slug}`)">{{ doc.name }}</a>
      </SectionHeading>
      <ApiTable
        :label="`${doc.name} keys`"
        kind="keys"
        :columns="['Key', 'What it does']"
        :rows="doc.keyboard!.map(({ keys, action }) => ({ name: keys, description: action }))"
      />
    </template>
  </div>
</template>
