import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const separator: ComponentDoc = {
  slug: 'separator',
  name: 'Separator',
  category: 'Navigation',
  importName: 'Separator',
  summary: 'A line between two groups of content.',
  description: 'A thin line between two groups of content, horizontal or vertical.',
  native: '<hr>',
  cssFile: 'separator.css',
  demos: [
    {
      id: 'default',
      title: 'Horizontal',
      layout: 'fill',
      render: () => `<div>Profile</div>
<hr class="hl-separator" />
<div>Billing</div>`,
      code: snippets({
        use: ['Separator'],
        markup: () => `<div>Profile</div>
<Separator />
<div>Billing</div>`,
      }),
    },
    {
      id: 'vertical',
      title: 'Vertical',
      description: 'In a row, it stretches to the height of its neighbors.',
      layout: 'center',
      render: () => `<a href="#demo-vertical">Edit</a>
<hr class="hl-separator" aria-orientation="vertical" />
<a href="#demo-vertical">Share</a>`,
      code: snippets({
        use: ['Separator'],
        markup: () => `<a href="/edit">Edit</a>
<Separator orientation="vertical" />
<a href="/share">Share</a>`,
      }),
    },
  ],
  props: [
    {
      name: 'orientation',
      type: `'horizontal' | 'vertical'`,
      default: `'horizontal'`,
      description: 'The direction of the line. It also sets `aria-orientation`.',
    },
    {
      name: 'decorative',
      type: 'boolean',
      default: 'false',
      description: "Hide the line from screen readers when it's only there for looks.",
    },
  ],
  tokens: [{ name: '--hl-border', description: 'Line color.' }],
  a11y: [
    'An `<hr>` tells screen readers that the topic changes. If it doesn\'t, use `decorative`, or `role="presentation"` in HTML.',
  ],
  related: ['card', 'breadcrumb'],
};
