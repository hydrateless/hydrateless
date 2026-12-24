import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const toc: ComponentDoc = {
  slug: 'toc',
  name: 'Table of Contents',
  category: 'Navigation',
  importName: 'Toc',
  summary: 'Links to the headings on the page.',
  description:
    'Links to the headings on the page, collected for you and kept up to date. The section being read is highlighted. If the links have to work without JavaScript, render the list on the server instead.',
  needsJs: true,
  withoutJs: 'Nothing appears',
  native: '<nav>',
  cssFile: 'toc.css',
  enhancer: { fn: 'enhanceToc', subpath: '@hydrateless/enhancers/toc' },
  demos: [
    {
      id: 'default',
      title: 'From an article',
      description:
        'The `<nav>` starts out empty. The enhancer fills it from the headings in the element that `data-hl-content-selector` points to.',
      layout: 'split',
      render: () =>
        `<nav class="hl-toc" data-hl-toc data-hl-content-selector="#article" aria-label="On this page"></nav>
<article id="article">
  <h2>Before you start</h2>
  <p>You'll need Node and a project to add this to.</p>
  <h2>Install</h2>
  <h3>From npm</h3>
  <p>Add the package with the tool you already use.</p>
  <h2>First component</h2>
  <p>Paste some markup, and load the page.</p>
</article>`,
      code: snippets({
        use: ['Toc'],
        markup: () => `<Toc contentSelector="#article" aria-label="On this page" />`,
      }),
    },
  ],
  props: [
    {
      name: 'contentSelector',
      type: 'string',
      default: `'main, article'`,
      description:
        'Where to look for headings. The first match is used, or the whole page if there is none.',
    },
    {
      name: 'headings',
      type: 'string',
      default: `'h2,h3'`,
      description: 'Which headings to include.',
    },
    {
      name: 'scrollSpy',
      type: 'boolean',
      default: 'true',
      description: 'Highlight the section being read.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: string | null }',
      description: 'The reader reached another section. `value` is the `id` of its heading.',
    },
  ],
  tokens: [
    { name: '--hl-border', description: 'Border around the list.' },
    { name: '--hl-surface-2', description: 'Background of the current link.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
  ],
  a11y: [
    'Give the `<nav>` an `aria-label`, such as "On this page."',
    'Headings without an `id` get one, so every link has a target.',
    'The current section has `aria-current="true"`.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the next link.' },
    { keys: 'Enter', action: 'Go to that section.' },
  ],
  related: ['skip-link', 'breadcrumb'],
};
