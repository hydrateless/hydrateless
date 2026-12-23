<script setup lang="ts">
import { computed } from 'vue';
import { highlight } from '../lib/highlight';
import CopyButton from './CopyButton.vue';

const props = defineProps<{ code: string; lang?: string; filename?: string }>();
const highlighted = computed(() => highlight(props.code.trimEnd(), props.lang));
</script>

<template>
  <div class="docs-code">
    <div class="docs-code-bar">
      <slot name="bar">
        <span class="docs-code-filename">{{ filename }}</span>
      </slot>
      <CopyButton :text="code" label="Copy code" />
    </div>
    <pre tabindex="0" aria-label="Code example"><code v-html="highlighted" /></pre>
  </div>
</template>
