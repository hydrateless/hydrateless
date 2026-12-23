<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Disposer } from '@hydrateless/enhancers';
import { enhanceDemo } from '../lib/demo-runtime';

const enabled = ref(true);
const mounted = ref(false);
const root = ref<HTMLElement | null>(null);
let disposer: Disposer | undefined;

const enhance = () => {
  if (root.value && enabled.value) disposer = enhanceDemo(root.value);
};
const teardown = () => {
  disposer?.();
  disposer = undefined;
};
onMounted(() => {
  enhance();
  mounted.value = true;
});
onBeforeUnmount(teardown);
// Tear down against the old markup, then enhance the fresh copy.
watch(enabled, teardown, { flush: 'pre' });
watch(enabled, enhance, { flush: 'post' });

const DEMOS = [
  {
    name: 'Tabs',
    off: 'Each tab is a radio button, so CSS alone swaps the panel.',
    on: 'The same markup becomes real tabs to a screen reader.',
    html: `<div class="hl-tabs" data-hl-tabs>
  <div class="hl-tablist" aria-label="Plan">
    <label class="hl-tab"><input type="radio" name="bench-tabs" value="monthly" checked /> Monthly</label>
    <label class="hl-tab"><input type="radio" name="bench-tabs" value="yearly" /> Yearly</label>
  </div>
  <div class="hl-tabpanels">
    <div class="hl-tabpanel">$9 a month, billed today.</div>
    <div class="hl-tabpanel">$90 a year, two months free.</div>
  </div>
</div>`,
  },
  {
    name: 'Accordion',
    off: 'Each section is a native <details>, which opens and closes itself.',
    on: 'Adds arrow keys between headers and keeps one section open.',
    html: `<div class="hl-accordion" data-hl-accordion>
  <details open><summary>Can I cancel anytime?</summary><div class="hl-accordion-panel">Yes, from the billing page.</div></details>
  <details><summary>Do you offer refunds?</summary><div class="hl-accordion-panel">Within 30 days, no questions.</div></details>
</div>`,
  },
  {
    name: 'Modal',
    off: 'The browser opens it, keeps focus inside, and closes it on Esc.',
    on: 'Also locks the page scroll behind it and reports every open and close.',
    html: `<button type="button" class="hl-button" data-hl-intent="primary" command="show-modal" commandfor="bench-modal">Delete project</button>
<dialog id="bench-modal" class="hl-modal" data-hl-modal closedby="any" aria-labelledby="bench-modal-title">
  <div class="hl-modal-header" id="bench-modal-title">Delete this project?</div>
  <div class="hl-modal-body">Its 12 builds go with it. This can't be undone.</div>
  <div class="hl-modal-footer docs-studio-row">
    <button type="button" class="hl-button" data-hl-intent="danger" command="close" commandfor="bench-modal">Delete</button>
    <button type="button" class="hl-button" data-hl-variant="ghost" command="close" commandfor="bench-modal">Keep it</button>
  </div>
</dialog>`,
  },
  {
    name: 'Dropdown menu',
    off: 'Opens on click, and closes on Esc or a click elsewhere.',
    on: 'Adds arrow keys, jumping to an item by typing, and checkable items.',
    html: `<div class="hl-dropdown" data-hl-dropdown>
  <button type="button" class="hl-button" data-hl-variant="outline" data-hl-dropdown-trigger popovertarget="bench-menu" aria-haspopup="menu">Sort by</button>
  <ul id="bench-menu" class="hl-dropdown-menu" data-hl-dropdown-menu role="menu" aria-label="Sort by" popover>
    <li role="none"><button type="button" role="menuitemradio" aria-checked="true" data-hl-value="newest">Newest</button></li>
    <li role="none"><button type="button" role="menuitemradio" aria-checked="false" data-hl-value="oldest">Oldest</button></li>
    <li role="none"><button type="button" role="menuitemradio" aria-checked="false" data-hl-value="name">Name</button></li>
  </ul>
</div>`,
  },
];
</script>

<template>
  <div class="docs-bench" :data-demo-ready="mounted ? '' : undefined">
    <button
      type="button"
      class="docs-bench-switch"
      role="switch"
      :aria-checked="enabled"
      :disabled="!mounted"
      @click="enabled = !enabled"
    >
      JavaScript is {{ enabled ? 'on' : 'off' }}
    </button>
    <!-- Keyed here rather than on the articles: the list never changes, so Vue
         would patch those in place and keep the attributes an enhancer added. -->
    <div :key="String(enabled)" ref="root" class="docs-bench-grid">
      <article v-for="demo in DEMOS" :key="demo.name">
        <div class="docs-live docs-bench-stage" v-html="demo.html" />
        <h3>{{ demo.name }}</h3>
        <p>{{ enabled ? demo.on : demo.off }}</p>
      </article>
    </div>
  </div>
</template>
