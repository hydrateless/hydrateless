<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useClipboard } from '../lib/clipboard';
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
import ThemePreview from './ThemePreview.vue';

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

onMounted(() => {
  apply(fromQuery(new URLSearchParams(window.location.search)));
  mounted.value = true;
});
</script>

<template>
  <p class="docs-no-js">
    The studio needs JavaScript. The <a href="/guide/theming">theming guide</a> lists every variable
    you can set by hand.
  </p>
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

      <!-- An output is labelable too, so a wrapping label would name it instead. -->
      <div class="docs-studio-field">
        <span>
          <label for="studio-radius">Corner radius</label>
          <output for="studio-radius">{{ theme.radius }}px</output>
        </span>
        <input
          id="studio-radius"
          v-model.number="theme.radius"
          type="range"
          min="0"
          max="20"
          :aria-valuetext="`${theme.radius} pixels`"
          :disabled="!mounted"
        />
      </div>

      <div class="docs-studio-field">
        <span>
          <label for="studio-text">Text size</label>
          <output for="studio-text">{{ theme.text }}px</output>
        </span>
        <input
          id="studio-text"
          v-model.number="theme.text"
          type="range"
          min="13"
          max="20"
          :aria-valuetext="`${theme.text} pixels`"
          :disabled="!mounted"
        />
      </div>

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

    <ThemePreview :tokens="tokens" />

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
