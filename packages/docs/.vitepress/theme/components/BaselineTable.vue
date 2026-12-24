<script setup lang="ts">
import { withBase } from 'vitepress';
import { allComponents } from '../../data/registry';

const enhanced = allComponents.filter((doc) => doc.enhancer);
</script>

<template>
  <table>
    <thead>
      <tr>
        <th scope="col">Component</th>
        <th scope="col">Works without JavaScript</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="doc in enhanced" :key="doc.slug">
        <td>
          <a :href="withBase(`/components/${doc.slug}`)">{{ doc.name }}</a>
        </td>
        <td>{{ doc.withoutJs }}</td>
      </tr>
    </tbody>
  </table>
</template>
