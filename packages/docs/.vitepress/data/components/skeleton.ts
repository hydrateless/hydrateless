import type { ComponentDoc, KnobValues } from '../types';
import { snippets, unless } from './_util';

const size = (v: KnobValues): [string, string?] =>
  v.shape === 'circle' ? ['3rem', '3rem'] : v.shape === 'rect' ? ['12rem', '5rem'] : ['12rem'];

export const skeleton: ComponentDoc = {
  slug: 'skeleton',
  name: 'Skeleton',
  category: 'Feedback',
  importName: 'Skeleton',
  summary: 'Gray shapes that hold the place of loading content.',
  description:
    "Gray shapes that hold the place of content while it loads, so the page doesn't jump when it arrives.",
  cssFile: 'skeleton.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        {
          id: 'shape',
          type: 'select',
          label: 'Shape',
          options: ['rect', 'text', 'circle'],
          default: 'rect',
        },
      ],
      render: (v) => {
        const [width, height] = size(v);
        return `<span class="hl-skeleton"${unless('rect', 'data-hl-shape', v.shape)} aria-hidden="true" style="inline-size: ${width}${height ? `; block-size: ${height}` : ''}"></span>`;
      },
      code: snippets({
        use: ['Skeleton'],
        markup: (v) => {
          const [width, height] = size(v);
          return `<Skeleton${unless('rect', 'shape', v.shape)} width="${width}"${height ? ` height="${height}"` : ''} />`;
        },
      }),
    },
    {
      id: 'card',
      title: 'A loading card',
      description: "Match the shape and size of what's coming, and skip the small details.",
      layout: 'column',
      render: () =>
        `<div class="hl-card" aria-busy="true">
  <div class="hl-card-body" style="display: grid; gap: 1rem">
    <span class="hl-skeleton" data-hl-shape="circle" aria-hidden="true"></span>
    <span class="hl-skeleton" data-hl-shape="text" aria-hidden="true" style="inline-size: 40%"></span>
    <span class="hl-skeleton" data-hl-shape="text" aria-hidden="true"></span>
  </div>
</div>`,
      code: snippets({
        use: ['Card', 'CardBody', 'Skeleton'],
        markup: () =>
          `<Card aria-busy="true">
  <CardBody $grid>
    <Skeleton shape="circle" />
    <Skeleton shape="text" width="40%" />
    <Skeleton shape="text" />
  </CardBody>
</Card>`,
        tweak: {
          react: (markup) => markup.replace('$grid', `style={{ display: 'grid', gap: '1rem' }}`),
          vue: (markup) => markup.replace('$grid', 'style="display: grid; gap: 1rem"'),
          svelte: (markup) => markup.replace('$grid', 'style="display: grid; gap: 1rem"'),
        },
      }),
    },
  ],
  props: [
    {
      name: 'shape',
      type: `'rect' | 'text' | 'circle'`,
      default: `'rect'`,
      description: 'A block, a line of text, or a circle.',
    },
    {
      name: 'width',
      type: 'string | number',
      default: `'100%'`,
      description: 'Any CSS width. A number is in pixels.',
    },
    {
      name: 'height',
      type: 'string | number',
      description: 'Any CSS height. A number is in pixels.',
    },
  ],
  tokens: [
    { name: '--hl-surface-3', description: 'The shape itself.' },
    { name: '--hl-surface-2', description: 'The light that moves across it.' },
    { name: '--hl-radius-md', description: 'Corner radius of a rectangle.' },
  ],
  a11y: [
    'Hide skeletons from screen readers with `aria-hidden="true"`. The components do it for you.',
    'Put `aria-busy="true"` on the region that\'s loading, and take it off when the content arrives.',
    'With reduced motion turned on, the shapes hold still.',
  ],
  related: ['spinner', 'progress', 'card'],
};
