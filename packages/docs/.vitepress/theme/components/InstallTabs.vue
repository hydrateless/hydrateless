<script setup lang="ts">
import { computed } from 'vue';
import { MANAGERS, usePackageManager } from '../../shared/package-manager';
import CodeView from './CodeView.vue';

const props = withDefaults(defineProps<{ packages?: string }>(), {
  packages: 'hydrateless @hydrateless/auto',
});

const { manager, setManager, mounted } = usePackageManager();
const command = computed(
  () => `${manager.value} ${manager.value === 'npm' ? 'install' : 'add'} ${props.packages}`,
);
</script>

<template>
  <CodeView class="docs-install" :code="command" lang="sh">
    <template #bar>
      <div class="docs-tabs" role="group" aria-label="Package manager">
        <button
          v-for="m in MANAGERS"
          :key="m"
          type="button"
          :aria-pressed="manager === m"
          :disabled="!mounted"
          @click="setManager(m)"
        >
          {{ m }}
        </button>
      </div>
    </template>
  </CodeView>
</template>
