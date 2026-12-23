import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const skipLink: ComponentDoc = {
  slug: 'skip-link',
  name: 'Skip Link',
  category: 'Navigation',
  importName: 'SkipLink',
  summary: 'A shortcut past the navigation, for keyboard users.',
  description:
    'A link to the main content that stays hidden until it gets focus. It saves keyboard users from tabbing through the navigation on every page.',
  native: '<a>',
  cssFile: 'skip-link.css',
  demos: [
    {
      id: 'default',
      title: 'Hidden until focused',
      description:
        'Click inside the preview and press `Tab`. The link appears, and `Enter` moves focus to the paragraph.',
      layout: 'fill',
      render: () =>
        `<a class="hl-skip-link" href="#main-content" target="_self">Skip to content</a>
<div id="main-content" tabindex="-1">The main content of the page starts here.</div>`,
      code: snippets({
        use: ['SkipLink'],
        markup: () => `<SkipLink href="#main-content" />
<main id="main-content" tabindex="-1">
  The main content of the page starts here.
</main>`,
        tweak: { react: (markup) => markup.replace('tabindex="-1"', 'tabIndex={-1}') },
      }),
    },
  ],
  props: [
    {
      name: 'href',
      type: 'string',
      required: true,
      description: 'The `id` of the main content, starting with `#`.',
    },
    {
      name: 'children',
      type: 'string',
      default: `'Skip to content'`,
      description: "The link text. In Vue and Svelte, it's the default slot or snippet.",
    },
  ],
  tokens: [
    { name: '--hl-fg', description: 'Background.' },
    { name: '--hl-surface', description: 'Text.' },
    { name: '--hl-radius-sm', description: 'Corner radius.' },
  ],
  a11y: [
    'Make it the first thing in the `<body>` that can take focus.',
    'Put `tabindex="-1"` on the target, so focus moves there and the next `Tab` continues from it.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Show the link.' },
    { keys: 'Enter', action: 'Move to the main content.' },
  ],
  related: ['toc', 'breadcrumb'],
};
