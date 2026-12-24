<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Disposer } from '@hydrateless/enhancers';
import { data as semantic } from '../../data/semantic.data';
import { enhanceDemo } from '../lib/demo-runtime';

/** The same components in both color schemes, under one set of tokens. */
const props = defineProps<{ tokens: Record<string, string> }>();

// The preview is only part of the page, so it redeclares the semantic tokens
// next to the palette they read. In a stylesheet, `:root` holds both.
const style = computed(() => ({ ...semantic, ...props.tokens }));

const root = ref<HTMLElement | null>(null);
let disposer: Disposer | undefined;
onMounted(() => {
  if (root.value) disposer = enhanceDemo(root.value);
});
onBeforeUnmount(() => disposer?.());

const preview = (id: string): string => `
<div class="hl-card">
  <div class="hl-card-header">
    <h3 class="hl-card-title">Workspace settings</h3>
    <p class="hl-card-description">Shown to everyone you invite.</p>
  </div>
  <div class="hl-card-body docs-studio-stack">
    <div class="hl-field">
      <label class="hl-label" for="${id}-name">Name</label>
      <input id="${id}-name" class="hl-input" value="Analytical Engines" />
      <p class="hl-help">See the <a href="/guide/theming" style="color:var(--hl-primary)">naming rules</a>.</p>
    </div>
    <label class="hl-switch"><input type="checkbox" role="switch" checked /> Email notifications</label>
    <div class="hl-slider-group" data-hl-slider data-hl-unit="%">
      <input type="range" class="hl-slider" value="60" aria-label="Storage limit" />
      <output></output>
    </div>
  </div>
  <div class="hl-card-footer docs-studio-row">
    <button type="button" class="hl-button" data-hl-intent="primary">Save</button>
    <button type="button" class="hl-button" data-hl-intent="primary" data-hl-variant="soft">Preview</button>
    <button type="button" class="hl-button" data-hl-variant="outline">Cancel</button>
  </div>
</div>
<div class="hl-tabs" data-hl-tabs>
  <div role="tablist" aria-label="Reports">
    <button type="button" role="tab" id="${id}-t1" aria-controls="${id}-p1" aria-selected="true">Today</button>
    <button type="button" role="tab" id="${id}-t2" aria-controls="${id}-p2" aria-selected="false" tabindex="-1">This week</button>
  </div>
  <div role="tabpanel" id="${id}-p1" aria-labelledby="${id}-t1" tabindex="0">12 builds, all passing.</div>
  <div role="tabpanel" id="${id}-p2" aria-labelledby="${id}-t2" tabindex="0" hidden>84 builds, two failures.</div>
</div>
<div class="docs-studio-row">
  <span class="hl-badge" data-hl-intent="primary" data-hl-variant="solid">New</span>
  <span class="hl-badge" data-hl-intent="primary" data-hl-variant="soft">Draft</span>
  <span class="hl-badge" data-hl-intent="success" data-hl-variant="soft">Active</span>
  <label class="hl-checkbox"><input type="checkbox" checked /> Archive</label>
  <label class="hl-radio"><input type="radio" name="${id}-r" checked /> Weekly</label>
</div>
<div class="hl-alert" data-hl-intent="info">
  <div class="hl-alert-body"><p class="hl-alert-title">Scheduled maintenance</p>Saturday, 2:00 to 3:00 a.m.</div>
</div>`;
const SCHEMES = [
  { id: 'light', label: 'Light', html: preview('studio-light') },
  { id: 'dark', label: 'Dark', html: preview('studio-dark') },
];
</script>

<template>
  <div ref="root" class="docs-studio-previews">
    <section
      v-for="scheme in SCHEMES"
      :key="scheme.id"
      class="docs-studio-preview"
      :data-hl-theme="scheme.id"
      :style="style"
      :aria-label="`${scheme.label} preview`"
    >
      <div class="docs-live docs-studio-stack" v-html="scheme.html" />
    </section>
  </div>
</template>
