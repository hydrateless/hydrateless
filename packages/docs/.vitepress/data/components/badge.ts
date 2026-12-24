import type { ComponentDoc } from '../types';
import { INTENTS, escapeHtml, snippets, unless } from './_util';

const STATUSES = {
  neutral: 'Draft',
  primary: 'New',
  info: 'In review',
  success: 'Active',
  warning: 'Expiring',
  danger: 'Failed',
};

export const badge: ComponentDoc = {
  slug: 'badge',
  name: 'Badge',
  category: 'Feedback',
  importName: 'Badge',
  summary: 'A small label for a status or count.',
  description: 'A small label for a status, a count, or a category.',
  cssFile: 'badge.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        { id: 'label', type: 'text', label: 'Label', default: 'Active' },
        { id: 'intent', type: 'select', label: 'Intent', options: INTENTS, default: 'success' },
        {
          id: 'variant',
          type: 'select',
          label: 'Variant',
          options: ['soft', 'solid', 'outline'],
          default: 'soft',
        },
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md'], default: 'md' },
      ],
      render: (v) =>
        `<span class="hl-badge"${unless('neutral', 'data-hl-intent', v.intent)}${unless('soft', 'data-hl-variant', v.variant)}${unless('md', 'data-hl-size', v.size)}>${escapeHtml(v.label)}</span>`,
      code: snippets({
        use: ['Badge'],
        markup: (v) =>
          `<Badge${unless('neutral', 'intent', v.intent)}${unless('soft', 'variant', v.variant)}${unless('md', 'size', v.size)}>${escapeHtml(v.label)}</Badge>`,
      }),
    },
    {
      id: 'intents',
      title: 'Intents',
      layout: 'row',
      render: () =>
        Object.entries(STATUSES)
          .map(
            ([intent, label]) =>
              `<span class="hl-badge"${unless('neutral', 'data-hl-intent', intent)}>${label}</span>`,
          )
          .join('\n'),
      code: snippets({
        use: ['Badge'],
        markup: () =>
          Object.entries(STATUSES)
            .map(
              ([intent, label]) => `<Badge${unless('neutral', 'intent', intent)}>${label}</Badge>`,
            )
            .join('\n'),
      }),
    },
  ],
  props: [
    {
      name: 'intent',
      type: `'neutral' | 'primary' | 'danger' | 'success' | 'warning' | 'info'`,
      default: `'neutral'`,
      description: 'The color, by meaning.',
    },
    {
      name: 'variant',
      type: `'soft' | 'solid' | 'outline'`,
      default: `'soft'`,
      description: 'How much the badge stands out.',
    },
    { name: 'size', type: `'sm' | 'md'`, default: `'md'`, description: 'Padding and font size.' },
  ],
  tokens: [
    { name: '--hl-success-subtle', description: 'Soft background. Each intent has its own.' },
    { name: '--hl-success-subtle-fg', description: 'Soft and outline text.' },
    { name: '--hl-success', description: 'Solid background.' },
    { name: '--hl-surface-2', description: 'Background of the neutral badge.' },
    { name: '--hl-radius-full', description: 'Corner radius.' },
  ],
  a11y: [
    'A badge is plain text to a screen reader. A lone "3" means little, so add context such as `aria-label="3 unread messages"` to the link or button around it.',
    "Color alone doesn't carry the meaning, so say it in the label.",
  ],
  related: ['alert', 'avatar'],
};
