import type { ComponentDoc } from '../types';
import { attr, snippets, str, unless } from './_util';

export const alert: ComponentDoc = {
  slug: 'alert',
  name: 'Alert',
  category: 'Feedback',
  importName: 'Alert',
  summary: 'A message that stays on the page.',
  description:
    'A message about the page or something that just happened. It stays in place, unlike a [Toast](/components/toast). The optional enhancer makes it dismissible.',
  withoutJs: 'Everything but dismissing',
  cssFile: 'alert.css',
  enhancer: { fn: 'enhanceAlert', subpath: '@hydrateless/enhancers/alert' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'fill',
      knobs: [
        {
          id: 'intent',
          type: 'select',
          label: 'Intent',
          options: ['info', 'success', 'warning', 'danger', 'neutral'],
          default: 'warning',
        },
        { id: 'title', type: 'text', label: 'Title', default: 'Your trial ends Friday' },
        { id: 'body', type: 'text', label: 'Body', default: 'Pick a plan to keep your projects.' },
      ],
      render: (v) =>
        `<div class="hl-alert" role="status"${unless('info', 'data-hl-intent', v.intent)}>
  <div class="hl-alert-body">${v.title ? `\n    <p class="hl-alert-title">${str(v, 'title')}</p>` : ''}
    <p>${str(v, 'body')}</p>
  </div>
</div>`,
      code: snippets({
        use: ['Alert'],
        markup: (v) =>
          `<Alert role="status"${unless('info', 'intent', v.intent)}${attr('title', v.title)}>
  ${str(v, 'body')}
</Alert>`,
      }),
    },
    {
      id: 'dismissible',
      title: 'Dismissible',
      description:
        "Add `data-hl-alert`, and a button with `data-hl-dismiss` inside it. The framework components don't include this. In an app, stop rendering the `Alert` instead.",
      layout: 'fill',
      render: () =>
        `<div class="hl-alert" role="status" data-hl-intent="success" data-hl-alert>
  <div class="hl-alert-body">
    <p class="hl-alert-title">Changes saved</p>
    <p>They're live for everyone.</p>
  </div>
  <button type="button" data-hl-dismiss aria-label="Dismiss"></button>
</div>`,
    },
  ],
  props: [
    {
      name: 'intent',
      type: `'info' | 'success' | 'warning' | 'danger' | 'neutral'`,
      default: `'info'`,
      description: 'The color, by meaning.',
    },
    {
      name: 'title',
      type: 'string',
      description: 'A bold line above the message. In React, it can be any node.',
    },
    {
      name: 'icon',
      type: 'ReactNode',
      only: ['react'],
      description:
        "An SVG before the text. It takes the color of the intent. In Vue it's a slot, and in Svelte it's a snippet.",
    },
    {
      name: 'role',
      type: 'string',
      default: `'alert'`,
      description:
        'How urgently screen readers announce the message. Use `status` when it can wait its turn.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'A `data-hl-alert` was dismissed or shown again.',
    },
  ],
  tokens: [
    { name: '--hl-info', description: 'Stripe and icon. Each intent has its own.' },
    { name: '--hl-info-subtle', description: 'Background.' },
    { name: '--hl-info-subtle-fg', description: 'Text.' },
    { name: '--hl-radius-md', description: 'Corner radius.' },
  ],
  a11y: [
    'Use `role="alert"` for problems, since it interrupts whatever a screen reader is saying. Use `role="status"` for everything else.',
    'Both roles announce messages that appear after the page loads. One that was there from the start gets read like any other text.',
    "Color alone doesn't carry the meaning, so say it in the text too.",
  ],
  keyboard: [{ keys: 'Enter / Space', action: 'On the dismiss button, dismiss the alert.' }],
  related: ['toast', 'badge'],
};
