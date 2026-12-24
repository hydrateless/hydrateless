import type { ComponentDoc } from '../types';
import { snippets, unless } from './_util';

export const progress: ComponentDoc = {
  slug: 'progress',
  name: 'Progress',
  category: 'Feedback',
  importName: 'Progress',
  summary: 'A bar that shows how much is done.',
  description:
    "A native `<progress>` bar for work with a known length, or an animated one when you can't say how long it will take.",
  native: '<progress>',
  cssFile: 'progress.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'column',
      knobs: [
        { id: 'value', type: 'number', label: 'Value', default: 60, min: 0, max: 100, step: 1 },
        {
          id: 'intent',
          type: 'select',
          label: 'Intent',
          options: ['primary', 'success', 'warning', 'danger', 'info'],
          default: 'primary',
        },
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
        { id: 'indeterminate', type: 'boolean', label: 'Unknown length', default: false },
      ],
      render: (v) =>
        `<progress class="hl-progress"${v.indeterminate ? '' : ` value="${v.value}" max="100"`} aria-label="Upload"${unless('primary', 'data-hl-intent', v.intent)}${unless('md', 'data-hl-size', v.size)}></progress>`,
      code: snippets({
        use: ['Progress'],
        markup: (v) =>
          `<Progress${v.indeterminate ? '' : ` value={${v.value}}`} aria-label="Upload"${unless('primary', 'intent', v.intent)}${unless('md', 'size', v.size)} />`,
      }),
    },
  ],
  props: [
    {
      name: 'value',
      type: 'number',
      description: "How much is done. Leave it out when you don't know.",
    },
    {
      name: 'max',
      type: 'number',
      default: '100',
      description: 'The value that means finished. In plain HTML, the default is 1.',
    },
    {
      name: 'intent',
      type: `'primary' | 'success' | 'warning' | 'danger' | 'info'`,
      default: `'primary'`,
      description: 'The color, by meaning.',
    },
    { name: 'size', type: `'sm' | 'md' | 'lg'`, default: `'md'`, description: 'Thickness.' },
  ],
  tokens: [
    { name: '--hl-primary', description: 'The filled part.' },
    { name: '--hl-surface-3', description: 'The rest of the track.' },
    { name: '--hl-radius-full', description: 'Corner radius.' },
  ],
  a11y: [
    'Name the bar with an `aria-label` or a `<label>`.',
    'Screen readers can read the value, but most don\'t announce it as it changes. For long tasks, report milestones in a `role="status"` element.',
    'With reduced motion turned on, a bar of unknown length holds still.',
  ],
  related: ['spinner', 'skeleton', 'slider'],
};
