<script setup lang="ts">
import { FRAMEWORKS, FRAMEWORK_LABELS, useFramework, type Framework } from '../../shared/framework';

withDefaults(
  defineProps<{
    /** Languages to offer; defaults to all of them. */
    only?: readonly Framework[];
    /** What is showing, when it can differ from the reader's preference. */
    active?: Framework;
  }>(),
  { only: () => FRAMEWORKS, active: undefined },
);

const { framework, setFramework } = useFramework();
</script>

<template>
  <div class="docs-tabs" role="group" aria-label="Code language">
    <button
      v-for="fw in only"
      :key="fw"
      type="button"
      :aria-pressed="(active ?? framework) === fw"
      @click="setFramework(fw)"
    >
      {{ FRAMEWORK_LABELS[fw] }}
    </button>
  </div>
</template>
