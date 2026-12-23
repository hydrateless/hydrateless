import type { ComponentDoc } from './types';
import type { Metrics } from './metrics.data';
import type { EnhancerOptions, OptionsData } from './options.data';
import type { TokenData, TokenRow } from './tokens.data';
import { allComponents, getComponent } from './registry';
import { SITE_URL } from './site';
import { FRAMEWORK_LABELS } from '../shared/framework';
import { tidy } from '../shared/tidy';
import { formatBytes } from '../theme/lib/bytes';

/** The build-time data component pages draw on. */
export interface PageData {
  metrics: Metrics;
  enhancers: OptionsData;
  tokens: TokenData;
}

type Cell = string | undefined;

const cell = (text: Cell): string => (text ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
const code = (text: Cell): string => (text ? `\`${text}\`` : '');

function table(head: string[], rows: Cell[][]): string {
  const line = (cells: Cell[]): string => `| ${cells.map(cell).join(' | ')} |`;
  return [line(head), line(head.map(() => '---')), ...rows.map(line)].join('\n');
}

const fence = (source: string, lang: string): string =>
  `\`\`\`${lang}\n${source.trimEnd()}\n\`\`\``;

const LANGS = {
  react: ['React', 'tsx'],
  vue: ['Vue', 'vue'],
  svelte: ['Svelte', 'svelte'],
} as const;

const optionTable = ({ options }: EnhancerOptions): string =>
  table(
    ['Option', 'Type', 'Default', 'Attribute', 'Description'],
    options.map((o) => [
      code(o.name),
      code(o.type),
      code(o.default),
      code(o.attribute),
      o.description,
    ]),
  );

const methodTable = ({ api }: EnhancerOptions): string =>
  table(
    ['Member', 'Type', 'Description'],
    api.map((m) => [code(m.name), code(m.type), m.description]),
  );

const eventTable = (events: NonNullable<ComponentDoc['events']>): string =>
  table(
    ['Event', 'Detail', 'Description'],
    events.map((e) => [code(e.name), code(e.detail), e.description]),
  );

const keyTable = (keyboard: NonNullable<ComponentDoc['keyboard']>): string =>
  table(
    ['Key', 'What it does'],
    keyboard.map((k) => [k.keys, k.action]),
  );

/**
 * A component page as Markdown. The rendered page comes from `ComponentDoc.vue`;
 * this is the same content for readers that want text: site search, the
 * Markdown copy of each page, and `llms-full.txt`. Heading ids match the page.
 */
export function componentToMarkdown(
  doc: ComponentDoc,
  { metrics, enhancers }: Pick<PageData, 'metrics' | 'enhancers'>,
  { snippets = true } = {},
): string {
  const out: string[] = [`# ${doc.name}`, doc.description];
  const enhancer = doc.enhancer && enhancers[doc.enhancer.fn];

  out.push(
    [
      `- CSS: \`hydrateless/${doc.cssFile}\` (${formatBytes(metrics.css[doc.slug])} gzipped)`,
      enhancer && doc.enhancer
        ? `- JavaScript: ${doc.needsJs ? 'required' : 'optional'}, \`${doc.enhancer.fn}\` from \`${doc.enhancer.subpath}\` (${formatBytes(metrics.js[enhancer.name])} gzipped)`
        : '- JavaScript: none',
      `- Without JavaScript: ${doc.withoutJs ?? 'Everything works'}`,
      ...(doc.native ? [`- Built on: \`${doc.native}\``] : []),
    ].join('\n'),
    '## Examples {#examples}',
  );

  for (const demo of doc.demos) {
    out.push(`### ${demo.title ?? doc.name} {#demo-${demo.id}}`);
    if (demo.description) out.push(demo.description);
    if (!snippets) continue;
    const values = Object.fromEntries((demo.knobs ?? []).map((knob) => [knob.id, knob.default]));
    out.push(fence(tidy((demo.code?.html ?? demo.render)(values)), 'html'));
    for (const [framework, [label, lang]] of Object.entries(LANGS)) {
      const render = demo.code?.[framework as keyof typeof LANGS];
      if (render) out.push(`${label}:`, fence(tidy(render(values)), lang));
    }
  }

  if (doc.a11y?.length || doc.keyboard?.length) {
    out.push('## Accessibility {#accessibility}');
    if (doc.a11y?.length) out.push(doc.a11y.map((note) => `- ${note}`).join('\n'));
    if (doc.keyboard?.length) {
      out.push(
        '### Keyboard {#keyboard}',
        table(
          ['Key', 'What it does'],
          doc.keyboard.map(({ keys, action }) => [keys, action]),
        ),
      );
    }
  }

  if (doc.props?.length) {
    out.push(
      '## Props {#props}',
      table(
        ['Prop', 'Type', 'Default', 'Description'],
        doc.props.map((p) => [
          code(p.name),
          code(p.type),
          code(p.default),
          p.only
            ? `${p.description} Only in ${p.only.map((name) => FRAMEWORK_LABELS[name]).join(' and ')}.`
            : p.description,
        ]),
      ),
    );
  }

  if (enhancer && doc.enhancer) {
    out.push(
      '## JavaScript {#javascript}',
      `Selector: \`${enhancer.selector}\`.`,
      fence(
        `import { ${enhancer.fn} } from '${doc.enhancer.subpath}';\n\nconst handle = ${enhancer.fn}(document);`,
        'ts',
      ),
      '### Options {#options}',
      optionTable(enhancer),
      '### Methods {#methods}',
      methodTable(enhancer),
    );
  }

  if (doc.events?.length) {
    out.push(`${enhancer ? '###' : '##'} Events {#events}`, eventTable(doc.events));
  }

  if (doc.tokens?.length) {
    out.push(
      '## CSS variables {#css-variables}',
      table(
        ['Variable', 'Used for'],
        doc.tokens.map((t) => [code(t.name), t.description]),
      ),
    );
  }

  return out.join('\n\n');
}

/** Drop the `{#id}` suffixes and make site links absolute, for text readers. */
export function toPlainMarkdown(markdown: string): string {
  return markdown
    .replace(/^(#{1,6} .*?)\s*\{#[\w-]+\}$/gm, '$1')
    .replace(/\]\((\/[^)\s#]*)(#[^)\s]*)?\)/g, (_, path: string, hash = '') => {
      const page = path.endsWith('/') ? `${path}index` : path;
      return `](${SITE_URL}${/\.\w+$/.test(page) ? page : `${page}.md`}${hash})`;
    });
}

/**
 * A guide page as plain Markdown: frontmatter off, and the docs' own Vue
 * components replaced with what they show.
 */
export function guideToMarkdown(
  source: string,
  expand: (component: string, attributes: Record<string, string>) => string,
): string {
  return (
    source
      .replace(/^---\n[\s\S]*?\n---\n/, '')
      // The fenced copy of the markup follows each slot demo.
      .replace(/<Demo\b[^>]*>[\s\S]*?<\/Demo>\n*/g, '')
      .replace(
        /^<([A-Z]\w+)((?:\s+[\w-]+="[^"]*")*)\s*\/>$/gm,
        (_, name: string, attrs: string) => {
          const attributes = Object.fromEntries(
            [...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]),
          );
          return expand(name, attributes);
        },
      )
      .replace(
        /^::: *(\w+)(?: +(.*))?$/gm,
        (_, kind: string, title = '') => `**${title || kind}**\n`,
      )
      .replace(/^:::$/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

const slug = (title: string): string => title.toLowerCase().replace(/\W+/g, '-');

const tokenTable = (tokens: TokenRow[]): string =>
  table(
    ['Variable', 'Default', 'Used for'],
    tokens.map((t) => [code(t.name), code(t.value), t.description]),
  );

/** The generated tables a guide can hold, as Markdown, by component name. */
export const guideTables: Record<
  string,
  (attributes: Record<string, string>, data: PageData) => string
> = {
  Example({ component, id }) {
    const demo = getComponent(component)!.demos.find((entry) => entry.id === id)!;
    const values = Object.fromEntries((demo.knobs ?? []).map((knob) => [knob.id, knob.default]));
    return fence(tidy(demo.render(values)), 'html');
  },

  BaselineTable: () =>
    table(
      ['Component', 'Works without JavaScript'],
      allComponents
        .filter((doc) => doc.enhancer)
        .map((doc) => [`[${doc.name}](/components/${doc.slug})`, doc.withoutJs]),
    ),

  KeyboardReference: () =>
    allComponents
      .filter((doc) => doc.keyboard?.length)
      .map((doc) => `### ${doc.name} {#keys-${doc.slug}}\n\n${keyTable(doc.keyboard!)}`)
      .join('\n\n'),

  EnhancerReference: (_, { enhancers }) =>
    Object.values(enhancers)
      .map((enhancer) => {
        const doc = allComponents.find((component) => component.enhancer?.fn === enhancer.fn);
        return [
          `### ${enhancer.fn} {#${enhancer.fn.toLowerCase()}}`,
          `Finds \`${enhancer.selector}\`.${doc ? ` See [${doc.name}](/components/${doc.slug}).` : ''}`,
          optionTable(enhancer),
          methodTable(enhancer),
          ...(doc?.events ? [eventTable(doc.events)] : []),
        ].join('\n\n');
      })
      .join('\n\n'),

  TokenReference({ part }, { tokens }) {
    if (part === 'scales') {
      return tokens.scale
        .map(
          (group) =>
            `### ${group.title} {#scale-${slug(group.title)}}\n\n${tokenTable(group.tokens)}`,
        )
        .join('\n\n');
    }
    return [
      ...tokens.semantic.map(
        (group) => `### ${group.title} {#${slug(group.title)}}\n\n${tokenTable(group.tokens)}`,
      ),
      `### Intents {#intents}\n\n${tokenTable(Object.values(tokens.intents).flat())}`,
      `### Ramps {#ramps}\n\n${Object.keys(tokens.ramps)
        .map((name) => `- \`--hl-${name}-*\``)
        .join('\n')}`,
    ].join('\n\n');
  },
};
