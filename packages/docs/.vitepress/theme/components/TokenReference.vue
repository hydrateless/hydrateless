<script setup lang="ts">
import { data as tokens, type TokenRow } from '../../data/tokens.data';
import { INTENT_ROLES } from '../../shared/intents';
import ApiTable from './ApiTable.vue';
import SectionHeading from './SectionHeading.vue';

defineProps<{ part: 'colors' | 'scales' }>();

const intents = Object.keys(tokens.intents);
const defined = new Set(Object.values(tokens.intents).flatMap((rows) => rows.map((r) => r.name)));
// `light-dark(gray-50, gray-950)` reads better than the full `var()` calls.
const rows = (list: TokenRow[]) =>
  list.map(({ value, ...row }) => ({ ...row, type: value.replace(/var\(--hl-([\w-]+)\)/g, '$1') }));
const id = (title: string): string => title.toLowerCase().replace(/\W+/g, '-');
</script>

<template>
  <div v-if="part === 'colors'">
    <template v-for="group in tokens.semantic" :key="group.title">
      <SectionHeading :id="id(group.title)" :level="3">{{ group.title }}</SectionHeading>
      <ApiTable
        v-if="group.title !== 'Shadows'"
        :label="`${group.title} tokens`"
        kind="token"
        :columns="['Variable', 'Used for']"
        :rows="rows(group.tokens)"
      />
      <ul v-else class="docs-shadows">
        <li v-for="token in group.tokens.filter((t) => !/color/.test(t.name))" :key="token.name">
          <span :style="{ boxShadow: `var(${token.name})` }" />
          <code>{{ token.name }}</code>
        </li>
      </ul>
    </template>

    <SectionHeading id="intents" :level="3">Intents</SectionHeading>
    <p>
      Buttons, badges, alerts, progress bars, and toasts take an intent. Every intent has the same
      roles, except that only <code>primary</code> has <code>-active</code>.
    </p>
    <div class="docs-table-wrap">
      <table class="docs-table docs-intents">
        <thead>
          <tr>
            <th scope="col">Suffix</th>
            <th v-for="intent in intents" :key="intent" scope="col">{{ intent }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="role in INTENT_ROLES" :key="role.suffix">
            <th scope="row">
              <code>{{ role.suffix || '(none)' }}</code>
              <span>{{ role.description }}</span>
            </th>
            <td v-for="intent in intents" :key="intent" :data-label="intent">
              <span
                v-if="defined.has(`--hl-${intent}${role.suffix}`)"
                class="docs-chip"
                :title="`--hl-${intent}${role.suffix}`"
                :style="{ background: `var(--hl-${intent}${role.suffix})` }"
              />
              <span v-else class="docs-muted">None</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <SectionHeading id="ramps" :level="3">Ramps</SectionHeading>
    <p>
      The roles above point at these ramps, which run from 50 to 950. Use them in your own CSS for a
      color that no role covers.
    </p>
    <ul class="docs-ramps">
      <li v-for="(steps, name) in tokens.ramps" :key="name">
        <code>--hl-{{ name }}-*</code>
        <span>
          <i
            v-for="step in steps"
            :key="step.name"
            :title="`${step.name}: ${step.value}`"
            :style="{ background: `var(${step.name})` }"
          />
        </span>
      </li>
    </ul>
  </div>

  <div v-else>
    <template v-for="group in tokens.scale" :key="group.title">
      <SectionHeading :id="`scale-${id(group.title)}`" :level="3">{{ group.title }}</SectionHeading>
      <dl class="docs-scale">
        <div v-for="token in group.tokens" :key="token.name" :title="token.description">
          <dt>
            <code>{{ token.name }}</code>
          </dt>
          <dd>{{ token.value }}</dd>
        </div>
      </dl>
    </template>
  </div>
</template>
