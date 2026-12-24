<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { Disposer } from '@hydrateless/enhancers';
import type { DemoDef, KnobValues } from '../../data/types';
import { FRAMEWORKS, FRAMEWORK_LANGS, useFramework } from '../../shared/framework';
import { tidy } from '../../shared/tidy';
import { enhanceDemo, hasEnhancer } from '../lib/demo-runtime';
import { renderInline } from '../lib/inline';
import Knobs from './Knobs.vue';
import CodeView from './CodeView.vue';
import FrameworkSwitcher from './FrameworkSwitcher.vue';
import Icon from './Icon.vue';

// `demo` drives the rich, data-driven mode (knobs + per-framework code). With
// no `demo`, the default slot is rendered as the live preview, which lets the
// guide pages wrap raw markup in the same controllable frame.
const props = defineProps<{ demo?: DemoDef; layout?: string }>();

const { framework } = useFramework();

const defaults = (): KnobValues => {
  const out: KnobValues = {};
  for (const knob of props.demo?.knobs ?? []) out[knob.id] = knob.default;
  return out;
};

const values = reactive<KnobValues>(defaults());
const theme = ref<'auto' | 'light' | 'dark'>('auto');
const dir = ref<'ltr' | 'rtl'>('ltr');
const jsEnabled = ref(true);
const revision = ref(0);
const result = ref('');
const mounted = ref(false);

const stageEl = ref<HTMLElement | null>(null);
let disposer: Disposer | undefined;

const layout = computed(() => props.demo?.layout ?? props.layout ?? 'row');
const previewHtml = computed(() => (props.demo ? props.demo.render({ ...values }) : ''));

// CSS-only examples have no enhancer to switch off, so they get no switch.
const enhanced = computed(() => !props.demo || hasEnhancer(previewHtml.value));

// Offer only the languages this example has a snippet for. HTML always works:
// it falls back to the live markup.
const languages = computed(() =>
  FRAMEWORKS.filter((fw) => fw === 'html' || props.demo?.code?.[fw]),
);
const displayFramework = computed(() =>
  languages.value.includes(framework.value) ? framework.value : 'html',
);

const snippet = computed(() => {
  if (!props.demo) return '';
  const fn = props.demo.code?.[displayFramework.value];
  return tidy((fn ?? props.demo.render)({ ...values }));
});
const snippetLang = computed(() => FRAMEWORK_LANGS[displayFramework.value]);

function teardown() {
  disposer?.();
  disposer = undefined;
  result.value = '';
}

function applyEnhancers() {
  const root = stageEl.value;
  if (!root || !jsEnabled.value) return;
  const report = (event: Event) => {
    const { value, checked } = (event as CustomEvent).detail ?? {};
    if (value == null) return;
    result.value = `${event.type === 'hl:command' ? 'Ran' : 'Selected'}: ${value}${typeof checked === 'boolean' ? (checked ? ' (on)' : ' (off)') : ''}`;
  };
  root.addEventListener('hl:select', report);
  root.addEventListener('hl:command', report);
  const destroy = enhanceDemo(root);
  disposer = () => {
    root.removeEventListener('hl:select', report);
    root.removeEventListener('hl:command', report);
    destroy();
  };
}

// Dispose while the old DOM is still attached, then enhance only after Vue has
// patched it. Separate async nextTick callbacks can lose the owning disposer
// when several controls change in the same update.
const previewState = [previewHtml, jsEnabled, revision];
watch(previewState, teardown, { flush: 'pre' });
watch(previewState, applyEnhancers, { flush: 'post' });
onMounted(async () => {
  // VitePress reads the page's headings for its outline right after mount, and
  // an enhancer can give a demo's own headings ids. Let the outline go first.
  await nextTick();
  if (!disposer) applyEnhancers();
  mounted.value = true;
});
onBeforeUnmount(teardown);

function reset() {
  Object.assign(values, defaults());
  theme.value = 'auto';
  dir.value = 'ltr';
  jsEnabled.value = true;
  // Also restore native inputs, dismissed alerts, sorted rows, and open panels
  // when the knob values themselves have not changed.
  revision.value += 1;
}
const THEMES = ['auto', 'light', 'dark'] as const;
const THEME_ICONS = { auto: 'auto', light: 'sun', dark: 'moon' } as const;
const themeName = computed(() => theme.value[0].toUpperCase() + theme.value.slice(1));

function cycleTheme() {
  theme.value = THEMES[(THEMES.indexOf(theme.value) + 1) % THEMES.length];
}
</script>

<template>
  <section class="hl-demo-block" :data-demo-ready="mounted ? '' : undefined">
    <header v-if="demo?.title || demo?.description" class="hl-demo-head">
      <h3 v-if="demo?.title" :id="`demo-${demo.id}`" tabindex="-1">
        {{ demo.title }}
        <a
          class="header-anchor"
          :href="`#demo-${demo.id}`"
          :aria-label="`Permalink to &quot;${demo.title}&quot;`"
          >&#8203;</a
        >
      </h3>
      <p v-if="demo?.description" v-html="renderInline(demo.description)" />
    </header>

    <div class="hl-demo-frame">
      <div class="hl-demo-toolbar">
        <button
          v-if="enhanced"
          type="button"
          class="hl-demo-btn hl-demo-js"
          :disabled="!mounted"
          :aria-pressed="!jsEnabled"
          :title="jsEnabled ? 'Turn the enhancer off' : 'Turn the enhancer on'"
          @click="jsEnabled = !jsEnabled"
        >
          JS: {{ jsEnabled ? 'On' : 'Off' }}
        </button>
        <span v-else>No JavaScript</span>
        <span class="hl-demo-spacer" />
        <button
          type="button"
          class="hl-demo-btn"
          :aria-label="`Theme: ${themeName}`"
          :title="`Preview theme: ${themeName}`"
          :data-active="theme === 'auto' ? undefined : ''"
          :disabled="!mounted"
          @click="cycleTheme"
        >
          <Icon :name="THEME_ICONS[theme]" />
        </button>
        <button
          type="button"
          class="hl-demo-btn"
          title="Text direction"
          :data-active="dir === 'rtl' ? '' : undefined"
          :aria-pressed="dir === 'rtl'"
          :disabled="!mounted"
          @click="dir = dir === 'ltr' ? 'rtl' : 'ltr'"
        >
          {{ dir.toUpperCase() }}
        </button>
        <button
          type="button"
          class="hl-demo-btn"
          aria-label="Reset"
          title="Reset this example"
          :disabled="!mounted"
          @click="reset"
        >
          <Icon name="reset" />
        </button>
      </div>

      <!-- No attribute in auto mode: the preview inherits the page's scheme,
           which the server can't know, so nothing flashes on load. -->
      <div class="hl-demo-preview" :data-hl-theme="theme === 'auto' ? undefined : theme" :dir="dir">
        <div
          v-if="demo"
          :key="`${revision}-${jsEnabled}`"
          ref="stageEl"
          class="hl-demo-stage"
          :class="`is-${layout}`"
          v-html="previewHtml"
        />
        <div
          v-else
          :key="`slot-${revision}-${jsEnabled}`"
          ref="stageEl"
          class="hl-demo-stage"
          :class="`is-${layout}`"
        >
          <slot />
        </div>
      </div>

      <p v-if="result" class="hl-demo-result" role="status">{{ result }}</p>

      <Knobs
        v-if="demo?.knobs?.length"
        :knobs="demo.knobs"
        :values="values"
        :disabled="!mounted"
        @change="(id, val) => (values[id] = val)"
      />

      <CodeView v-if="demo" :code="snippet" :lang="snippetLang">
        <template #bar>
          <FrameworkSwitcher :only="languages" :active="displayFramework" />
        </template>
      </CodeView>
    </div>
  </section>
</template>
