<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useData, withBase } from 'vitepress';
import { REPO_URL } from '../../data/site';
import Icon from './Icon.vue';

const { page } = useData();
const markdownUrl = computed(() => withBase(`/${page.value.relativePath}`));
const sourceUrl = computed(() => {
  const component = /^components\/(?!index)(.+)\.md$/.exec(page.value.relativePath);
  const file = component
    ? `.vitepress/data/components/${component[1]}.ts`
    : page.value.relativePath;
  return `${REPO_URL}/edit/main/packages/docs/${file}`;
});

const status = ref<'idle' | 'copied' | 'failed'>('idle');
const ready = ref(false);
onMounted(() => (ready.value = true));
watch(markdownUrl, () => (status.value = 'idle'));

async function copy() {
  try {
    const response = await fetch(markdownUrl.value);
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
      throw new Error('No Markdown copy of this page');
    }
    await navigator.clipboard.writeText(await response.text());
    status.value = 'copied';
  } catch {
    status.value = 'failed';
  }
  setTimeout(() => (status.value = 'idle'), 2500);
}
</script>

<template>
  <div class="docs-page-actions">
    <button type="button" :disabled="!ready" @click="copy">
      <Icon :name="status === 'copied' ? 'check' : 'copy'" />
      <span aria-live="polite">{{
        status === 'copied'
          ? 'Copied'
          : status === 'failed'
            ? "Couldn't copy"
            : 'Copy page as Markdown'
      }}</span>
    </button>
    <a :href="sourceUrl"><Icon name="edit" /> Edit this page</a>
  </div>
</template>
