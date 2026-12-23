import type { ComponentDoc } from './types';
import type { Metrics } from './metrics.data';
import type { OptionsData } from './options.data';
import { SITE_URL } from './site';
import { FRAMEWORK_LABELS } from '../shared/framework';
import { tidy } from '../shared/tidy';
import { formatBytes } from '../theme/lib/bytes';

/** The build-time data component pages draw on. */
export interface PageData {
  metrics: Metrics;
  enhancers: OptionsData;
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

/**
 * A component page as Markdown. The rendered page comes from `ComponentDoc.vue`;
 * this is the same content for readers that want text: site search, the
 * Markdown copy of each page, and `llms-full.txt`. Heading ids match the page.
 */
export function componentToMarkdown(
  doc: ComponentDoc,
  { metrics, enhancers }: PageData,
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
      table(
        ['Option', 'Type', 'Default', 'Attribute', 'Description'],
        enhancer.options.map((o) => [
          code(o.name),
          code(o.type),
          code(o.default),
          code(o.attribute),
          o.description,
        ]),
      ),
      '### Methods {#methods}',
      table(
        ['Member', 'Type', 'Description'],
        enhancer.api.map((m) => [code(m.name), code(m.type), m.description]),
      ),
    );
  }

  if (doc.events?.length) {
    out.push(
      `${enhancer ? '###' : '##'} Events {#events}`,
      table(
        ['Event', 'Detail', 'Description'],
        doc.events.map((e) => [code(e.name), code(e.detail), e.description]),
      ),
    );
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
