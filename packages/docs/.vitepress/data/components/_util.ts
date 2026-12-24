import type { DemoDef, KnobValues, PropDef } from '../types';

/** Escape editable text for HTML and framework templates, including expressions. */
export const escapeHtml = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"'{}]/g, (character) => `&#${character.charCodeAt(0)};`);

/**
 * Serialize one attribute from a knob value: `true` renders bare, `false` and
 * empty values render nothing, and everything else renders as `name="value"`.
 */
export const attr = (name: string, value: unknown): string =>
  value === false || value == null || value === ''
    ? ''
    : value === true
      ? ` ${name}`
      : ` ${name}="${escapeHtml(value)}"`;

/** Like `attr`, but renders nothing when the value is the component's default. */
export const unless = (fallback: unknown, name: string, value: unknown): string =>
  value === fallback ? '' : attr(name, value);

/** The six semantic intents every themed component shares. */
export const INTENTS = ['neutral', 'primary', 'danger', 'success', 'warning', 'info'];

/** Where a floating surface sits relative to its trigger. */
export const PLACEMENT = `'top' | 'bottom' | 'start' | 'end'`;

type Flavor = 'react' | 'vue' | 'svelte';

interface SnippetParts {
  /** Components to import. */
  use: string[];
  /**
   * The markup, written once as JSX. Vue and Svelte get their own spelling of
   * attributes: `rows={3}` becomes `:rows="3"` and `className` becomes `class`.
   * `$model` marks where the bound value goes.
   */
  markup: (values: KnobValues) => string;
  /** Two-way state: a default prop in React, `v-model` in Vue, `bind:` in Svelte. */
  model?: {
    prop: string;
    /** Variable name in Vue and Svelte. */
    as: string;
    /** Initial value as source text. */
    initial: string | ((values: KnobValues) => string);
    /** `v-model` argument, for props other than the component's main value. */
    argument?: string;
  };
  /** Statements shared by all three, between the imports and the markup. */
  script?: string;
  /** Last-mile edits for one framework, such as a slot in place of a prop. */
  tweak?: Partial<Record<Flavor, (markup: string) => string>>;
}

const indent = (text: string, by = '  '): string => text.replace(/^(?=.)/gm, by);

const kebab = (name: string): string => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function importLine(names: string[], from: string): string {
  const line = `import { ${names.join(', ')} } from '${from}';`;
  return line.length <= 80 ? line : `import {\n  ${names.join(',\n  ')},\n} from '${from}';`;
}

/** `prop="text"` for a quoted literal, `prop={expression}` for anything else. */
const jsxValue = (name: string, source: string): string =>
  source === 'true'
    ? name
    : /^'[^']*'$/.test(source)
      ? `${name}="${source.slice(1, -1)}"`
      : `${name}={${source}}`;

const toVue = (markup: string): string =>
  markup
    .replace(/\bclassName=/g, 'class=')
    .replace(/\son([A-Z]\w*)=\{([^{}]*)\}/g, (_, name: string, handler: string) => {
      const event = kebab(name[0].toLowerCase() + name.slice(1));
      return ` @${event}="${handler}"`;
    })
    .replace(/\s([a-zA-Z-]+)=\{([^{}]*)\}/g, (_, name, value) => ` :${kebab(name)}="${value}"`)
    .replace(/\s([a-z]+[A-Z]\w*)(?==|\s|\/?>)/g, (_, name: string) => ` ${kebab(name)}`);

const toSvelte = (markup: string): string => markup.replace(/\bclassName=/g, 'class=');

/** One example as React, Vue, and Svelte source, generated from the same markup. */
export function snippets(parts: SnippetParts): NonNullable<DemoDef['code']> {
  const { use, model, script, tweak = {} } = parts;
  const render = (flavor: Flavor, values: KnobValues, binding: string): string => {
    let markup = parts.markup(values).replace(/\s?\$model/g, binding && ` ${binding}`);
    if (flavor === 'vue') markup = toVue(markup);
    if (flavor === 'svelte') markup = toSvelte(markup);
    return tweak[flavor]?.(markup) ?? markup;
  };
  const initial = (values: KnobValues): string =>
    typeof model?.initial === 'function' ? model.initial(values) : (model?.initial ?? '');

  return {
    react(values) {
      const uncontrolled = model && `default${model.prop[0].toUpperCase()}${model.prop.slice(1)}`;
      const start = initial(values);
      const binding = uncontrolled && start !== 'false' ? jsxValue(uncontrolled, start) : '';
      const markup = render('react', values, binding);
      const roots = markup.match(/^<[A-Za-z]/gm)?.length ?? 0;
      return [
        importLine(use, '@hydrateless/react'),
        ...(script ? [script] : []),
        roots > 1 ? `<>\n${indent(markup)}\n</>` : markup,
      ].join('\n\n');
    },
    vue(values) {
      const binding = model
        ? `v-model${model.argument ? `:${model.argument}` : ''}="${model.as}"`
        : '';
      const setup = [
        ...(model ? [`import { ref } from 'vue';`] : []),
        importLine(use, '@hydrateless/vue'),
        ...(model ? ['', `const ${model.as} = ref(${initial(values)});`] : []),
        ...(script ? ['', script] : []),
      ];
      return `<script setup>\n${setup.join('\n')}\n</script>\n\n<template>\n${indent(render('vue', values, binding))}\n</template>`;
    },
    svelte(values) {
      const binding = model
        ? model.prop === model.as
          ? `bind:${model.prop}`
          : `bind:${model.prop}={${model.as}}`
        : '';
      const setup = [
        importLine(use, '@hydrateless/svelte'),
        ...(model ? ['', `let ${model.as} = $state(${initial(values)});`] : []),
        ...(script ? ['', script] : []),
      ];
      return `<script>\n${indent(setup.join('\n'))}\n</script>\n\n${render('svelte', values, binding)}`;
    },
  };
}

interface StateProps {
  type: string;
  /** Completes "…, when your own code controls it", e.g. `The selected tab`. */
  what: string;
  /** Describes the `default*` prop. */
  initial: string;
  /** Default value of the `default*` prop. */
  fallback?: string;
  /** Describes the change callback. */
  change: string;
}

function stateProps(prop: string, vModel: string, state: StateProps): PropDef[] {
  const name = prop[0].toUpperCase() + prop.slice(1);
  return [
    {
      name: prop,
      type: state.type,
      description: `${state.what}, when your own code controls it. In Vue, use \`${vModel}\`. In Svelte, use \`bind:${prop}\`.`,
    },
    {
      name: `default${name}`,
      type: state.type,
      ...(state.fallback ? { default: state.fallback } : {}),
      description: state.initial,
    },
    {
      name: `on${name}Change`,
      type: `(${prop}: ${state.type}) => void`,
      only: ['react', 'svelte'],
      description: state.change,
    },
  ];
}

/** The three props of a component whose state is a value. */
export const valueProps = (state: StateProps): PropDef[] => stateProps('value', 'v-model', state);

/** The three props of a component whose state is open or closed. */
export const openProps = (state: Omit<StateProps, 'type' | 'fallback'>): PropDef[] =>
  stateProps('open', 'v-model:open', { ...state, type: 'boolean', fallback: 'false' });

/** The checked state of a native checkbox, which each framework spells its own way. */
export const checkedProps: PropDef[] = [
  {
    name: 'checked',
    type: 'boolean',
    only: ['react', 'svelte'],
    description:
      'Whether the control is on. In React, pair it with the native `onChange`. In Svelte, use `bind:checked`.',
  },
  {
    name: 'defaultChecked',
    type: 'boolean',
    only: ['react', 'svelte'],
    description: 'Start on, then let the browser keep track.',
  },
  {
    name: 'modelValue',
    type: 'boolean',
    only: ['vue'],
    description: 'Whether the control is on. Use it through `v-model`.',
  },
];

/** The value of a native text-like control. */
export const inputValueProps = (type = 'string'): PropDef[] => [
  {
    name: 'value',
    type,
    only: ['react', 'svelte'],
    description:
      'The current value. In React, pair it with the native `onChange`, or use `defaultValue` and let the browser keep track. In Svelte, use `bind:value`.',
  },
  {
    name: 'modelValue',
    type,
    only: ['vue'],
    description: 'The current value. Use it through `v-model`.',
  },
];

/** Read a knob value as escaped template text. */
export const str = (values: KnobValues, key: string): string => escapeHtml(values[key]);
