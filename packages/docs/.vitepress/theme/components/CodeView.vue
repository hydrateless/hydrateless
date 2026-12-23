<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { highlight } from '../lib/highlight';
import CopyButton from './CopyButton.vue';

const props = defineProps<{ code: string; lang?: string; filename?: string }>();
const slots = useSlots();
const highlighted = computed(() => highlight(props.code.trimEnd(), props.lang));
</script>

<template>
  <div class="docs-code">
    <div v-if="filename || slots.bar" class="docs-code-bar">
      <slot name="bar">
        <span class="docs-code-filename">{{ filename }}</span>
      </slot>
      <CopyButton :text="code" label="Copy code" />
    </div>
    <CopyButton v-else :text="code" label="Copy code" />
    <pre tabindex="0" aria-label="Code example"><code v-html="highlighted" /></pre>
  </div>
</template>
