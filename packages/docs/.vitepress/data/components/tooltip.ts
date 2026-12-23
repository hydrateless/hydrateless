import type { ComponentDoc } from '../types';
import { snippets, unless } from './_util';

export const tooltip: ComponentDoc = {
  slug: 'tooltip',
  name: 'Tooltip',
  category: 'Actions & Overlays',
  importName: 'Tooltip',
  summary: 'A short hint on hover or focus.',
  description:
    'A short hint that appears when you hover or focus a control. CSS alone can show it. The enhancer adds delays, lets the pointer cross onto the tip, closes it with `Esc`, and lifts it above anything that would clip it.',
  withoutJs: 'Shows on hover and focus',
  native: '[popover]',
  cssFile: 'tooltip.css',
  enhancer: { fn: 'enhanceTooltip', subpath: '@hydrateless/enhancers/tooltip' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description:
        "Focus shows the tip right away. Hover waits a moment, so tips don't flash as the pointer passes by.",
      layout: 'center',
      knobs: [
        {
          id: 'placement',
          type: 'select',
          label: 'Placement',
          options: ['top', 'bottom', 'start', 'end'],
          default: 'top',
        },
      ],
      render: (v) =>
        `<button class="hl-button" data-hl-variant="outline" data-hl-tooltip="copy-tip" aria-describedby="copy-tip"${unless('top', 'data-hl-placement', v.placement)}>Copy link</button>
<span class="hl-tooltip" id="copy-tip" role="tooltip" hidden>The link works for one week.</span>`,
      code: snippets({
        use: ['Button', 'Tooltip'],
        markup: (v) =>
          `<Tooltip content="The link works for one week."${unless('top', 'placement', v.placement)}>
  <Button variant="outline">Copy link</Button>
</Tooltip>`,
      }),
    },
  ],
  props: [
    {
      name: 'content',
      type: 'string',
      required: true,
      description:
        'The hint. In React, it can be any node. In Vue and Svelte, use the `content` slot or snippet for more than text.',
    },
    {
      name: 'placement',
      type: `'top' | 'bottom' | 'start' | 'end'`,
      default: `'top'`,
      description: "The side to show it on. It moves to the other side when there's no room.",
    },
    {
      name: 'showDelay',
      type: 'number',
      default: '150',
      description: 'Milliseconds of hovering before it shows. Focus skips the wait.',
    },
    {
      name: 'hideDelay',
      type: 'number',
      default: '100',
      description: 'Milliseconds before it hides, which leaves time to move onto the tip.',
    },
    {
      name: 'open',
      type: 'boolean',
      description:
        'Whether the tip is showing, when your own code controls it. In Vue, use `v-model:open`. In Svelte, use `bind:open`.',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      only: ['react', 'svelte'],
      description: 'Called after the tip shows or hides.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The tip appeared or went away.',
    },
  ],
  tokens: [
    { name: '--hl-fg', description: 'Tip background.' },
    { name: '--hl-surface', description: 'Tip text.' },
    { name: '--hl-radius-sm', description: 'Corner radius.' },
  ],
  a11y: [
    'Attach tips to controls that can take focus. Keyboard users never see a tip on plain text.',
    "Phones have no hover, so don't put anything in a tip that people need.",
    "The tip describes the control but doesn't name it. An icon button still needs an `aria-label`.",
    'For the CSS version to work, the tip has to come right after its trigger in the HTML.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the control and show its tip.' },
    { keys: 'Esc', action: 'Hide the tip and leave focus where it is.' },
  ],
  related: ['popover', 'kbd'],
};
