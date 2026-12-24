import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const breadcrumb: ComponentDoc = {
  slug: 'breadcrumb',
  name: 'Breadcrumb',
  category: 'Navigation',
  importName: 'Breadcrumb',
  summary: 'Links from the home page down to this one.',
  description:
    'Links from the home page down to the current one, in a native `<nav>` with an ordered list.',
  native: '<nav>',
  cssFile: 'breadcrumb.css',
  demos: [
    {
      id: 'default',
      title: 'Three levels',
      layout: 'fill',
      render: () =>
        `<nav class="hl-breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/components/">Components</a></li>
    <li><span aria-current="page">Breadcrumb</span></li>
  </ol>
</nav>`,
      code: snippets({
        use: ['Breadcrumb', 'BreadcrumbItem'],
        markup: () =>
          `<Breadcrumb>
  <BreadcrumbItem href="/">Home</BreadcrumbItem>
  <BreadcrumbItem href="/components/">Components</BreadcrumbItem>
  <BreadcrumbItem current>Breadcrumb</BreadcrumbItem>
</Breadcrumb>`,
      }),
    },
  ],
  props: [
    {
      name: 'BreadcrumbItem.href',
      type: 'string',
      description: 'Where the item leads. Without it, the item is plain text.',
    },
    {
      name: 'BreadcrumbItem.current',
      type: 'boolean',
      default: 'false',
      description: 'Mark the current page with `aria-current="page"` and render it as text.',
    },
    {
      name: 'BreadcrumbItem.anchorProps',
      type: 'AnchorHTMLAttributes<HTMLAnchorElement>',
      only: ['react'],
      description: 'Attributes for the link. Everything else goes on the list item.',
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Links.' },
    { name: '--hl-fg', description: 'The current page.' },
    { name: '--hl-fg-subtle', description: 'Separators.' },
  ],
  a11y: [
    'The `aria-label` sets this `<nav>` apart from the others on the page. The components add "Breadcrumb" by default.',
    "The current page isn't a link, since it would lead nowhere.",
  ],
  related: ['pagination', 'menu'],
};
