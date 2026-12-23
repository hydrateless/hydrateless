import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { defineConfig, type DefaultTheme } from 'vitepress';
import { syntaxTheme } from './data/syntax-theme';
import {
  componentToMarkdown,
  guideTables,
  guideToMarkdown,
  toPlainMarkdown,
  type PageData,
} from './data/markdown';
import metricsLoader from './data/metrics.data';
import optionsLoader from './data/options.data';
import tokensLoader from './data/tokens.data';
import { componentsByCategory, getComponent } from './data/registry';
import { REPO_URL, SITE_DESCRIPTION, SITE_URL } from './data/site';

// Single source of truth for the version chip: the published library package.
const { version } = JSON.parse(
  readFileSync(new URL('../../hydrateless/package.json', import.meta.url), 'utf8'),
) as { version: string };
const fillVersion = (text: string): string =>
  text.replace(/%VERSION%/g, version).replace(/%MINOR%/g, version.replace(/\.\d+$/, ''));

let pageData: Promise<PageData> | undefined;
/** Sizes and enhancer options, loaded once for search and the Markdown copies. */
const loadPageData = (): Promise<PageData> =>
  (pageData ??= metricsLoader.load().then((metrics) => ({
    metrics,
    enhancers: optionsLoader.load(),
    tokens: tokensLoader.load(),
  })));

/** The component a page documents, if it is a component page. */
const componentFor = (relativePath: string) => {
  const slug = /^components\/(.+)\.md$/.exec(relativePath)?.[1];
  return slug ? getComponent(slug) : undefined;
};

/** Plain text for a meta tag. VitePress doesn't escape double quotes there. */
const stripCode = (text: string): string => text.replace(/`/g, '').replace(/"/g, "'");

/** A page's one-line summary: a component's own, or the `description` in the frontmatter. */
function summarize(relativePath: string, srcDir: string): string {
  const component = componentFor(relativePath);
  if (component) return component.summary;
  const source = readFileSync(join(srcDir, relativePath), 'utf8');
  const description = /^description: (.+)$/m.exec(source)?.[1];
  if (!description) throw new Error(`${relativePath} needs a one-line description.`);
  return description;
}

/** The meta description, which says a little more for a component page. */
function describe(relativePath: string, srcDir: string): string {
  const component = componentFor(relativePath);
  const summary = stripCode(summarize(relativePath, srcDir));
  return component
    ? `${component.name}: ${summary} Copy live examples for HTML, React, Vue, and Svelte.`
    : summary;
}

const canonical = (relativePath: string): string =>
  `${SITE_URL}/${relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`;

// The Components sidebar is derived from the component registry, so adding a
// component data file is all it takes to list it; there is no second list to
// keep in sync.
const componentSidebar: DefaultTheme.SidebarItem[] = [
  { text: 'Components', items: [{ text: 'All components', link: '/components/' }] },
  ...componentsByCategory().map(({ category, items }) => ({
    text: category,
    items: items.map((c) => ({ text: c.name, link: `/components/${c.slug}` })),
  })),
];

const guideSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Start here',
    items: [
      { text: 'Getting Started', link: '/guide/getting-started' },
      { text: 'CDN Usage', link: '/guide/cdn' },
      { text: 'Browser Support', link: '/guide/browser-support' },
      { text: 'Migration Guide', link: '/guide/migration' },
    ],
  },
  {
    text: 'Frameworks',
    items: [
      { text: 'React', link: '/frameworks/react' },
      { text: 'Vue', link: '/frameworks/vue' },
      { text: 'Svelte', link: '/frameworks/svelte' },
      { text: 'Astro', link: '/frameworks/astro' },
    ],
  },
  {
    text: 'Styling',
    items: [
      { text: 'Theming', link: '/guide/theming' },
      { text: 'Theme Studio', link: '/playground/theme' },
      { text: 'Dark Mode', link: '/guide/dark-mode' },
      { text: 'CSS Layers', link: '/guide/css-layers' },
      { text: 'Motion', link: '/guide/motion' },
      { text: 'Right-to-Left', link: '/guide/rtl' },
    ],
  },
  {
    text: 'Behavior',
    items: [
      { text: 'Data Attributes', link: '/guide/data-attributes' },
      { text: 'Accessibility', link: '/guide/accessibility' },
      { text: 'Forms', link: '/guide/forms' },
      { text: 'Server-Side Rendering', link: '/guide/ssr' },
      { text: 'Composing and Extending', link: '/guide/composing' },
    ],
  },
  {
    text: 'Reference',
    items: [{ text: 'Enhancer API', link: '/reference' }],
  },
];

export default defineConfig({
  title: 'Hydrateless',
  description: SITE_DESCRIPTION,
  lang: 'en-US',
  lastUpdated: true,
  cleanUrls: true,
  // The published CSS already targets our supported browsers. Reprocessing it
  // with the repository's PostCSS preset rewrites light-dark(), logical RTL
  // properties, and selectors, so previews no longer match the shipped library.
  vite: { css: { postcss: { plugins: [] } } },
  markdown: {
    theme: syntaxTheme,
    config(md) {
      // `%VERSION%` and `%MINOR%` in a guide stand for the current release.
      md.core.ruler.before('normalize', 'version', (state) => {
        state.src = fillVersion(state.src);
      });
      // Keep short identifiers whole: `data-hl-value` shouldn't split at a hyphen.
      const render = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (tokens, index, ...rest) => {
        if (tokens[index].content.length < 26) tokens[index].attrJoin('class', 'is-whole');
        return render(tokens, index, ...rest);
      };
    },
  },
  // The site is served at the root of the custom domain (hydrateless.com), so
  // the base is '/'. Overridable via DOCS_BASE for a subpath deployment (e.g.
  // a GitHub Project Pages preview at /hydrateless/).
  base: process.env.DOCS_BASE || '/',
  sitemap: { hostname: `${SITE_URL}/` },
  ignoreDeadLinks: [/^\.\/api\//],
  head: [
    [
      'link',
      { rel: 'icon', type: 'image/svg+xml', href: `${process.env.DOCS_BASE || '/'}favicon.svg` },
    ],
    ['meta', { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#1e0f23', media: '(prefers-color-scheme: dark)' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Hydrateless' }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/og-image.jpg` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    [
      'meta',
      {
        property: 'og:image:alt',
        content: 'A yellow drop on layers of cut plum paper, beside the name Hydrateless',
      },
    ],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],

  transformPageData(pageData, { siteConfig }) {
    if (pageData.isNotFound) return;
    pageData.description = describe(pageData.relativePath, siteConfig.srcDir);
  },

  transformHead({ pageData, title, description, assets }) {
    // Preload the faces every page paints with first.
    const fonts = assets.filter((file) =>
      /(?:familjen-grotesk|figtree)-latin-wght-normal.*\.woff2$/.test(file),
    );
    const url = canonical(pageData.relativePath);
    return [
      ...fonts.map((href): [string, Record<string, string>] => [
        'link',
        { rel: 'preload', href, as: 'font', type: 'font/woff2', crossorigin: '' },
      ]),
      ...(pageData.isNotFound
        ? []
        : ([
            ['link', { rel: 'canonical', href: url }],
            ['meta', { property: 'og:url', content: url }],
            [
              'link',
              {
                rel: 'alternate',
                type: 'text/markdown',
                href: `${SITE_URL}/${pageData.relativePath}`,
              },
            ],
          ] as [string, Record<string, string>][])),
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
    ];
  },

  // Every page also ships as Markdown at the same path plus `.md`, with an
  // index at /llms.txt and everything in one file at /llms-full.txt.
  async buildEnd({ pages, srcDir, outDir }) {
    const data = await loadPageData();
    const documents = new Map<string, string>();
    for (const page of pages) {
      const component = componentFor(page);
      const markdown = component
        ? componentToMarkdown(component, data)
        : guideToMarkdown(
            fillVersion(readFileSync(join(srcDir, page), 'utf8')),
            (name, attributes) => expandGuideComponent(name, attributes, data),
          );
      const text = `${toPlainMarkdown(markdown)}\n`;
      documents.set(page, text);
      const file = join(outDir, page);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }

    const entry = (path: string, name: string): string => {
      const page = path.endsWith('/') ? `${path.slice(1)}index.md` : `${path.slice(1)}.md`;
      return `- [${name}](${SITE_URL}/${page}): ${summarize(page, srcDir)}`;
    };
    const groups = [...guideSidebar, ...componentSidebar];
    const intro = `# Hydrateless\n\n> ${SITE_DESCRIPTION}\n\nVersion ${version}. Install with \`npm install hydrateless @hydrateless/auto\`, or use \`@hydrateless/react\`, \`@hydrateless/vue\`, or \`@hydrateless/svelte\`.`;
    const index = groups
      .map(
        ({ text, items }) =>
          `## ${text}\n\n${items!.map((item) => entry(item.link!, item.text!)).join('\n')}`,
      )
      .join('\n\n');
    writeFileSync(join(outDir, 'llms.txt'), `${intro}\n\n${index}\n`);
    const ordered = groups.flatMap(({ items }) => items!.map((item) => item.link!));
    writeFileSync(
      join(outDir, 'llms-full.txt'),
      [
        intro,
        ...ordered.flatMap((link) => {
          const page = link.endsWith('/') ? `${link.slice(1)}index.md` : `${link.slice(1)}.md`;
          return documents.get(page)?.trim() ?? [];
        }),
      ].join('\n\n---\n\n') + '\n',
    );
  },

  themeConfig: {
    logo: { src: '/logo.svg', width: 26, height: 26, alt: '' },
    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '^/(guide|frameworks)/' },
      { text: 'Components', link: '/components/', activeMatch: '^/components/' },
      { text: 'Theme Studio', link: '/playground/theme', activeMatch: '^/playground/' },
      { text: 'API', link: '/reference', activeMatch: '^/reference' },
      {
        text: `v${version}`,
        items: [
          { text: 'Release notes', link: `${REPO_URL}/releases` },
          { text: 'Migration guide', link: '/guide/migration' },
          { text: 'Roadmap', link: `${REPO_URL}/blob/main/ROADMAP.md` },
          { text: 'Contributing', link: `${REPO_URL}/blob/main/CONTRIBUTING.md` },
        ],
      },
    ],
    sidebar: {
      '/guide/': guideSidebar,
      '/frameworks/': guideSidebar,
      '/playground/': guideSidebar,
      '/reference': guideSidebar,
      '/components/': componentSidebar,
    },
    outline: [2, 3],
    socialLinks: [{ icon: 'github', link: REPO_URL }],
    search: {
      provider: 'local',
      options: {
        // Component pages are rendered by Vue from data, so their Markdown
        // files are nearly empty. Index the text version instead.
        async _render(src, env, md) {
          const data = await loadPageData();
          const component = componentFor(env.relativePath);
          const markdown = component
            ? componentToMarkdown(component, data, { snippets: false })
            : guideToMarkdown(src, (name, attributes) =>
                expandGuideComponent(name, attributes, data),
              );
          const html = md.render(markdown, env);
          return env.frontmatter?.search === false ? '' : html;
        },
        miniSearch: {
          searchOptions: {
            // A component's own page should outrank mentions of it.
            boostDocument: (id: string) =>
              /\/components\/[\w-]+$/.test(id) ? 3 : /migration/.test(id) ? 0.4 : 1,
          },
        },
      },
    },
  },
});

/** What a docs-only component in a guide shows, as Markdown. */
function expandGuideComponent(
  name: string,
  attributes: Record<string, string>,
  data: PageData,
): string {
  if (name === 'InstallTabs') {
    const packages = attributes.packages ?? 'hydrateless @hydrateless/auto';
    return `\`\`\`bash\nnpm install ${packages}\n\`\`\``;
  }
  const expand = guideTables[name];
  if (expand) return expand(attributes, data);
  if (name === 'ComponentGallery') {
    return componentsByCategory()
      .map(
        ({ category, items }) =>
          `## ${category}\n\n${items.map((c) => `- [${c.name}](/components/${c.slug}): ${c.summary}`).join('\n')}`,
      )
      .join('\n\n');
  }
  return '';
}
