<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import type { Disposer } from '@hydrateless/enhancers';
import { data as semantic } from '../../data/semantic.data';
import { useClipboard } from '../lib/clipboard';
import { enhanceDemo } from '../lib/demo-runtime';
import {
  DEFAULT_THEME,
  DENSITIES,
  FONTS,
  NEUTRALS,
  parseHex,
  themeContrast,
  themeCss,
  themeTokens,
  type ThemeOptions,
} from '../lib/theme';
import CodeView from './CodeView.vue';
import Icon from './Icon.vue';

const PRESETS: { name: string; theme: Partial<ThemeOptions> }[] = [
  { name: 'Default', theme: {} },
  { name: 'Plum', theme: { primary: '#804893', neutral: 'match', radius: 10, font: 'humanist' } },
  { name: 'Forest', theme: { primary: '#1f7a4d', neutral: 'stone', radius: 4, font: 'serif' } },
  { name: 'Ember', theme: { primary: '#c2410c', neutral: 'stone', radius: 14, density: 'roomy' } },
  { name: 'Ink', theme: { primary: '#18181b', neutral: 'gray', radius: 0, density: 'compact' } },
  { name: 'Lemon', theme: { primary: '#f7d962', neutral: 'gray', radius: 16, font: 'geometric' } },
];

const theme = reactive<ThemeOptions>({ ...DEFAULT_THEME });
const mounted = ref(false);

const tokens = computed(() => themeTokens(theme));
const css = computed(() => themeCss(tokens.value));
const checks = computed(() => themeContrast(theme));
// The preview is only part of the page, so it redeclares the semantic tokens
// next to the palette they read. In a stylesheet, `:root` holds both.
const previewStyle = computed(() => ({ ...semantic, ...tokens.value }));

const isActive = (preset: Partial<ThemeOptions>): boolean =>
  Object.entries({ ...DEFAULT_THEME, ...preset }).every(
    ([key, value]) => theme[key as keyof ThemeOptions] === value,
  );

// The text field accepts anything while typing and applies complete colors.
const hexDraft = ref<string | null>(null);
function setHex(value: string) {
  hexDraft.value = value;
  if (parseHex(value)) theme.primary = `#${value.trim().replace('#', '').toLowerCase()}`;
}

function apply(next: Partial<ThemeOptions>) {
  Object.assign(theme, DEFAULT_THEME, next);
  hexDraft.value = null;
}

/* The theme travels in the query string, so a link opens the same settings. */
const shareUrl = computed(() => {
  if (!mounted.value) return '';
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(theme)) {
    if (value !== DEFAULT_THEME[key as keyof ThemeOptions]) {
      query.set(key, String(value).replace('#', ''));
    }
  }
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${query.size ? `?${query}` : ''}`;
});
const { status: shareStatus, copy: share } = useClipboard(() => shareUrl.value);

function fromQuery(query: URLSearchParams): Partial<ThemeOptions> {
  const next: Partial<ThemeOptions> = {};
  const primary = query.get('primary');
  if (primary && parseHex(primary)) next.primary = `#${primary.toLowerCase()}`;
  const radius = Number(query.get('radius') ?? NaN);
  if (radius >= 0 && radius <= 20) next.radius = Math.round(radius);
  const text = Number(query.get('text') ?? NaN);
  if (text >= 13 && text <= 20) next.text = Math.round(text);
  const choice = <T extends object>(key: string, options: T): keyof T | undefined => {
    const value = query.get(key);
    return value && Object.hasOwn(options, value) ? (value as keyof T) : undefined;
  };
  const neutral = choice('neutral', NEUTRALS);
  if (neutral) next.neutral = neutral;
  const font = choice('font', FONTS);
  if (font) next.font = font;
  const density = choice('density', DENSITIES);
  if (density) next.density = density;
  return next;
}

const previewEl = ref<HTMLElement | null>(null);
let disposer: Disposer | undefined;
onMounted(() => {
  apply(fromQuery(new URLSearchParams(window.location.search)));
  if (previewEl.value) disposer = enhanceDemo(previewEl.value);
  mounted.value = true;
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
    <div class="hl-slider-group" data-hl-slider data-hl-unit=" GB">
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
  <div class="docs-studio" :data-studio-ready="mounted ? '' : undefined">
    <form class="docs-studio-controls" aria-label="Theme settings" @submit.prevent>
      <fieldset class="docs-studio-presets">
        <legend>Start from</legend>
        <button
          v-for="preset in PRESETS"
          :key="preset.name"
          type="button"
          :disabled="!mounted"
          :aria-pressed="isActive(preset.theme)"
          @click="apply(preset.theme)"
        >
          <i :style="{ background: preset.theme.primary ?? DEFAULT_THEME.primary }" />
          {{ preset.name }}
        </button>
      </fieldset>

      <div class="docs-studio-field">
        <label for="studio-hex">Primary color</label>
        <span class="docs-studio-color">
          <input
            v-model="theme.primary"
            type="color"
            aria-label="Primary color picker"
            :disabled="!mounted"
            @input="hexDraft = null"
          />
          <input
            id="studio-hex"
            type="text"
            spellcheck="false"
            autocomplete="off"
            maxlength="7"
            :disabled="!mounted"
            :value="hexDraft ?? theme.primary"
            :aria-invalid="hexDraft !== null && !parseHex(hexDraft) ? 'true' : undefined"
            @input="setHex(($event.target as HTMLInputElement).value)"
            @blur="hexDraft = null"
          />
        </span>
      </div>

      <label class="docs-studio-field">
        Neutrals
        <select v-model="theme.neutral" class="hl-knob-select" :disabled="!mounted">
          <option v-for="(name, key) in NEUTRALS" :key="key" :value="key">{{ name }}</option>
        </select>
      </label>

      <label class="docs-studio-field">
        <span
          >Corner radius <output>{{ theme.radius }}px</output></span
        >
        <input v-model.number="theme.radius" type="range" min="0" max="20" :disabled="!mounted" />
      </label>

      <label class="docs-studio-field">
        <span
          >Text size <output>{{ theme.text }}px</output></span
        >
        <input v-model.number="theme.text" type="range" min="13" max="20" :disabled="!mounted" />
      </label>

      <label class="docs-studio-field">
        Font
        <select v-model="theme.font" class="hl-knob-select" :disabled="!mounted">
          <option v-for="(name, key) in FONTS" :key="key" :value="key">{{ name }}</option>
        </select>
      </label>

      <label class="docs-studio-field">
        Control height
        <select v-model="theme.density" class="hl-knob-select" :disabled="!mounted">
          <option v-for="(name, key) in DENSITIES" :key="key" :value="key">{{ name }}</option>
        </select>
      </label>

      <div class="docs-studio-actions">
        <button type="button" class="hl-demo-btn" :disabled="!mounted" @click="apply({})">
          <Icon name="reset" /> Reset
        </button>
        <button type="button" class="hl-demo-btn" :disabled="!mounted" @click="share">
          <Icon :name="shareStatus === 'copied' ? 'check' : 'link'" />
          <span aria-live="polite">{{
            shareStatus === 'copied'
              ? 'Link copied'
              : shareStatus === 'failed'
                ? "Couldn't copy"
                : 'Copy link'
          }}</span>
        </button>
      </div>
    </form>

    <div ref="previewEl" class="docs-studio-previews">
      <section
        v-for="scheme in SCHEMES"
        :key="scheme.id"
        class="docs-studio-preview"
        :data-hl-theme="scheme.id"
        :style="previewStyle"
        :aria-label="`${scheme.label} preview`"
      >
        <div class="docs-live docs-studio-stack" v-html="scheme.html" />
      </section>
    </div>

    <div class="docs-studio-contrast">
      <table class="docs-table">
        <caption>
          Contrast of the primary color. Text needs at least 4.5 to 1.
        </caption>
        <thead>
          <tr>
            <th scope="col">Where</th>
            <th scope="col">Light</th>
            <th scope="col">Dark</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="check in checks" :key="check.name">
            <th scope="row">{{ check.name }}</th>
            <td v-for="ratio in [check.light, check.dark]" :data-low="ratio < 4.5 ? '' : undefined">
              {{ ratio.toFixed(1) }} to 1<template v-if="ratio < 4.5">, too low</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="docs-studio-output">
      <h2 id="your-theme" class="ignore-header" tabindex="-1">Your theme</h2>
      <template v-if="css">
        <p>Add this to a global stylesheet. It holds only the tokens you changed.</p>
        <CodeView :code="css" lang="css" filename="theme.css" />
      </template>
      <p v-else>
        You're on the defaults, so there's no CSS to add yet. Pick a preset or change a setting.
      </p>
    </div>
  </div>
</template>
