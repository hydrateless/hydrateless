<script setup lang="ts">
import { renderInline, renderKeys } from '../lib/inline';

export interface ApiRow {
  name: string;
  /** Shown under the name, in monospace. */
  type?: string;
  /** Text for the middle column. */
  value?: string;
  required?: boolean;
  description: string;
}

withDefaults(
  defineProps<{
    /** Names the scroll region for assistive technology. */
    label: string;
    /** Column headings: two, or three when rows carry a `value`. */
    columns: string[];
    rows: ApiRow[];
    /** `keys` renders names as keycaps; `token` shows a swatch for colors. */
    kind?: 'code' | 'keys' | 'token';
    /** Middle-column text for rows without a `value`. */
    empty?: string;
  }>(),
  { kind: 'code', empty: 'Not set' },
);

const isColor = (name: string): boolean =>
  /^--hl-(?:bg|surface|fg|border(?!-width)|ring|primary|danger|success|warning|info|scrim|overlay$|gray|brand)/.test(
    name,
  );
</script>

<template>
  <div class="docs-table-wrap" role="region" tabindex="0" :aria-label="label">
    <table class="docs-table" :class="{ 'is-keys': kind === 'keys' }">
      <colgroup>
        <col :style="{ width: columns.length === 3 ? '34%' : '36%' }" />
        <col v-if="columns.length === 3" style="width: 20%" />
        <col />
      </colgroup>
      <thead>
        <tr>
          <th v-for="column in columns" :key="column" scope="col">{{ column }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <td v-if="kind === 'keys'" v-html="renderKeys(row.name)" />
          <td v-else>
            <span class="docs-name">
              <span
                v-if="kind === 'token' && isColor(row.name)"
                class="docs-swatch"
                :style="{ background: `var(${row.name})` }"
              />
              <code>{{ row.name }}</code>
              <span v-if="row.required" class="docs-muted"> (required)</span>
            </span>
            <span v-if="row.type" class="docs-type">{{ row.type }}</span>
          </td>
          <td v-if="columns.length === 3" class="docs-default">
            <code v-if="row.value">{{ row.value }}</code>
            <span v-else class="docs-muted">{{ empty }}</span>
          </td>
          <td v-html="renderInline(row.description)" />
        </tr>
      </tbody>
    </table>
  </div>
</template>
