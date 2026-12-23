<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import { getComponent } from '../../data/registry';
import { data as metrics } from '../../data/metrics.data';
import { data as enhancers } from '../../data/options.data';
import { formatBytes } from '../lib/bytes';
import { renderInline } from '../lib/inline';
import ApiTable from './ApiTable.vue';
import CodeView from './CodeView.vue';
import Demo from './Demo.vue';
import SectionHeading from './SectionHeading.vue';

const props = defineProps<{ slug: string }>();

const doc = computed(() => {
  const component = getComponent(props.slug);
  if (!component) throw new Error(`No component data for "${props.slug}"`);
  return component;
});
const enhancer = computed(() => (doc.value.enhancer ? enhancers[doc.value.enhancer.fn] : null));
const categoryAnchor = computed(() => doc.value.category.toLowerCase().replace(/[^a-z]+/g, '-'));
const related = computed(() =>
  (doc.value.related ?? []).flatMap((slug) => getComponent(slug) ?? []),
);

const optionRows = computed(() =>
  (enhancer.value?.options ?? []).map((option) => ({
    ...option,
    value: option.default,
    // The default has its own column, so the comment needn't repeat it.
    description:
      option.description.replace(/\s*Defaults to `[^`]+`\./, '') +
      (option.attribute ? ` Markup: \`${option.attribute}\`.` : ''),
  })),
);

const usage = computed(() => {
  const ref = doc.value.enhancer;
  if (!ref) return '';
  return `import { ${ref.fn} } from '${ref.subpath}';\n\nconst handle = ${ref.fn}(document);\n\nhandle.api; // the methods below, for the first match\nhandle.destroy(); // remove every listener and attribute it added`;
});
</script>

<template>
  <div class="hl-cmp">
    <header>
      <p class="docs-cmp-crumb">
        <a :href="withBase('/components/')">Components</a> /
        <a :href="withBase(`/components/#${categoryAnchor}`)">{{ doc.category }}</a>
      </p>
      <h1>{{ doc.name }}</h1>
      <p class="docs-cmp-lead" v-html="renderInline(doc.description)" />

      <dl class="docs-facts">
        <div>
          <dt>CSS</dt>
          <dd>
            {{ formatBytes(metrics.css[doc.slug]) }}
            <small>{{ doc.cssFile }}</small>
          </dd>
        </div>
        <div>
          <dt>JavaScript</dt>
          <dd v-if="enhancer">
            {{ formatBytes(metrics.js[enhancer.name]) }}{{ doc.needsJs ? '' : ', optional' }}
            <small
              ><a href="#javascript">{{ enhancer.fn }}</a></small
            >
          </dd>
          <dd v-else>None</dd>
        </div>
        <div v-if="doc.native">
          <dt>Built on</dt>
          <dd>
            <code class="is-whole">{{ doc.native }}</code>
          </dd>
        </div>
        <div>
          <dt>Without JavaScript</dt>
          <dd>{{ doc.withoutJs ?? 'Everything works' }}</dd>
        </div>
      </dl>
    </header>

    <SectionHeading id="examples">Examples</SectionHeading>
    <Demo v-for="demo in doc.demos" :key="`${doc.slug}-${demo.id}`" :demo="demo" />

    <template v-if="doc.a11y?.length || doc.keyboard?.length">
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <ul v-if="doc.a11y?.length">
        <li v-for="note in doc.a11y" :key="note" v-html="renderInline(note)" />
      </ul>
      <template v-if="doc.keyboard?.length">
        <SectionHeading id="keyboard" :level="3">Keyboard</SectionHeading>
        <ApiTable
          label="Keyboard interactions"
          kind="keys"
          :columns="['Key', 'What it does']"
          :rows="doc.keyboard.map(({ keys, action }) => ({ name: keys, description: action }))"
        />
      </template>
    </template>

    <template v-if="doc.props?.length">
      <SectionHeading id="props">Props</SectionHeading>
      <p>
        The React, Vue, and Svelte components take these props and pass every other attribute
        through to the underlying element.
      </p>
      <ApiTable
        label="Component props"
        :columns="['Prop', 'Default', 'Description']"
        :rows="doc.props.map((prop) => ({ ...prop, value: prop.default }))"
      />
    </template>

    <template v-if="enhancer && doc.enhancer">
      <SectionHeading id="javascript">JavaScript</SectionHeading>
      <p>
        <a :href="withBase('/guide/getting-started#add-the-enhancers')">The auto-loader</a> finds
        <code>{{ enhancer.selector }}</code> and loads this enhancer for you. To call it yourself:
      </p>
      <CodeView :code="usage" lang="ts" />

      <SectionHeading id="options" :level="3">Options</SectionHeading>
      <p>
        Pass these as the second argument, or write the ones with a
        <a :href="withBase('/guide/data-attributes')">data attribute</a> in your markup.
      </p>
      <ApiTable
        label="Enhancer options"
        :columns="['Option', 'Default', 'Description']"
        :rows="optionRows"
      />

      <SectionHeading id="methods" :level="3">Methods</SectionHeading>
      <ApiTable
        label="Imperative API"
        :columns="['Member of handle.api', 'Description']"
        :rows="enhancer.api"
      />
    </template>

    <template v-if="doc.events?.length">
      <SectionHeading id="events" :level="enhancer ? 3 : 2">Events</SectionHeading>
      <p>Events bubble from the component root, so you can listen on any ancestor.</p>
      <ApiTable
        label="Component events"
        :columns="['Event', 'Description']"
        :rows="doc.events.map((event) => ({ ...event, type: event.detail }))"
      />
    </template>

    <template v-if="doc.tokens?.length">
      <SectionHeading id="css-variables">CSS variables</SectionHeading>
      <p>
        Set these on the component or any ancestor to restyle it. The
        <a :href="withBase('/playground/theme')">theme studio</a> previews the shared ones.
      </p>
      <ApiTable
        label="CSS variables"
        kind="token"
        :columns="['Variable', 'Used for']"
        :rows="doc.tokens"
      />
    </template>

    <template v-if="related.length">
      <SectionHeading id="related">Related</SectionHeading>
      <div class="docs-related">
        <a
          v-for="item in related"
          :key="item.slug"
          :href="withBase(`/components/${item.slug}`)"
          class="docs-related-card"
        >
          <strong>{{ item.name }}</strong>
          {{ item.summary }}
        </a>
      </div>
    </template>
  </div>
</template>
