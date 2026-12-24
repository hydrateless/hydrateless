import type { ComponentDoc } from '../types';
import { snippets, unless } from './_util';

export const spinner: ComponentDoc = {
  slug: 'spinner',
  name: 'Spinner',
  category: 'Feedback',
  importName: 'Spinner',
  summary: 'A sign that something is loading.',
  description:
    'A sign that something is loading. It takes the color of the text around it. When you know what the content will look like, a [Skeleton](/components/skeleton) makes the wait feel shorter.',
  cssFile: 'spinner.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        {
          id: 'size',
          type: 'select',
          label: 'Size',
          options: ['sm', 'md', 'lg', 'xl'],
          default: 'lg',
        },
      ],
      render: (v) =>
        `<span class="hl-spinner"${unless('md', 'data-hl-size', v.size)} role="status" aria-label="Loading"></span>`,
      code: snippets({
        use: ['Spinner'],
        markup: (v) => `<Spinner${unless('md', 'size', v.size)} />`,
      }),
    },
  ],
  props: [
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg' | 'xl'`,
      default: `'md'`,
      description: 'Diameter.',
    },
    {
      name: 'label',
      type: 'string',
      default: `'Loading'`,
      description: 'What screen readers announce. It becomes the `aria-label`.',
    },
  ],
  tokens: [{ name: 'currentColor', description: 'The spinner uses the text color of its parent.' }],
  a11y: [
    'The components set `role="status"` and the label. In plain HTML, add both yourself.',
    'With reduced motion turned on, the spinner is a still arc.',
    'Inside a button, use the [loading](/components/button#demo-icon) option. It disables the button too.',
  ],
  related: ['progress', 'skeleton', 'button'],
};
