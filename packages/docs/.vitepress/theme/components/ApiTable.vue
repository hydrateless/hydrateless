<script setup lang="ts">
import { FRAMEWORK_LABELS, type Framework } from '../../shared/framework';
import { renderInline, renderKeys } from '../lib/inline';

export interface ApiRow {
  name: string;
  /** Shown under the name, in monospace. */
  type?: string;
  /** Text for the middle column. */
  value?: string;
  required?: boolean;
  /** The frameworks this row applies to, when it isn't all of them. */
  only?: Framework[];
  description: string;
}

withDefaults(
  defineProps<{
    /** Names the table for assistive technology. */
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
  <!-- Narrow screens stack the cells with CSS, which can drop a table's native
       semantics, so the roles are spelled out. -->
  <div class="docs-table-wrap">
    <table
      class="docs-table"
      :class="{ 'is-keys': kind === 'keys' }"
      role="table"
      :aria-label="label"
    >
      <colgroup>
        <col :style="{ width: columns.length === 3 ? '34%' : '36%' }" />
        <col v-if="columns.length === 3" style="width: 20%" />
        <col />
      </colgroup>
      <thead role="rowgroup">
        <tr role="row">
          <th v-for="column in columns" :key="column" scope="col" role="columnheader">
            {{ column }}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr role="row" v-for="row in rows" :key="`${row.name}${row.only ?? ''}`">
          <td role="cell" v-if="kind === 'keys'" v-html="renderKeys(row.name)" />
          <td v-else role="cell">
            <span class="docs-name">
              <span
                v-if="kind === 'token' && isColor(row.name)"
                class="docs-swatch"
                :style="{ background: `var(${row.name})` }"
              />
              <code>{{ row.name }}</code>
            </span>
            <span v-if="row.type" class="docs-type">{{ row.type }}</span>
          </td>
          <td v-if="columns.length === 3" class="docs-default" role="cell" :data-label="columns[1]">
            <code v-if="row.value">{{ row.value }}</code>
            <span v-else-if="row.required">Required</span>
            <span v-else class="docs-muted">{{ empty }}</span>
          </td>
          <td role="cell">
            <span v-html="renderInline(row.description)" />
            <span v-if="row.only" class="docs-only">
              <span class="visually-hidden">Only in </span>
              <span v-for="name in row.only" :key="name">{{ FRAMEWORK_LABELS[name] }}</span>
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
