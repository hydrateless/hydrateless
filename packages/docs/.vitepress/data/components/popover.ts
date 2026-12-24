import type { ComponentDoc } from '../types';
import { PLACEMENT, openProps, snippets } from './_util';

export const popover: ComponentDoc = {
  slug: 'popover',
  name: 'Popover',
  category: 'Actions & Overlays',
  importName: 'Popover',
  summary: 'A small panel attached to a button.',
  description:
    'A small panel attached to a button, built on the native Popover API. The browser opens it, closes it, and keeps it above everything else. The enhancer reports the state to screen readers and positions it in browsers without CSS anchor positioning.',
  withoutJs: 'Opens and closes',
  native: '[popover]',
  cssFile: 'popover.css',
  enhancer: { fn: 'enhancePopover', subpath: '@hydrateless/enhancers/popover' },
  demos: [
    {
      id: 'default',
      title: 'Click to open',
      description: 'Close it with the button, `Esc`, or a click anywhere else.',
      layout: 'center',
      render: () =>
        `<button class="hl-button" data-hl-variant="outline" popovertarget="share-popover">Share</button>
<div class="hl-popover" id="share-popover" data-hl-popover popover role="dialog" aria-label="Share">
  Anyone with the link can view this page.
</div>`,
      code: snippets({
        use: ['Popover', 'PopoverTrigger'],
        markup: () =>
          `<PopoverTrigger target="share-popover" className="hl-button" data-hl-variant="outline">
  Share
</PopoverTrigger>
<Popover id="share-popover" aria-label="Share">
  Anyone with the link can view this page.
</Popover>`,
      }),
    },
  ],
  props: [
    ...openProps({
      what: 'Whether the popover is showing',
      initial: 'Open the popover when the component mounts.',
      change: 'Called after the popover opens or closes, whatever closed it.',
    }),
    {
      name: 'placement',
      type: PLACEMENT,
      default: `'bottom'`,
      description:
        "Where the popover goes in browsers without CSS anchor positioning. Add `-start` or `-end` to align it. Browsers with anchor positioning always open it below, or above when there's no room.",
    },
    {
      name: 'hover',
      type: 'boolean',
      default: 'false',
      description: 'Open on hover and focus as well as on click.',
    },
    {
      name: 'PopoverTrigger.target',
      type: 'string',
      required: true,
      description: 'The `id` of the popover.',
    },
    {
      name: 'PopoverTrigger.action',
      type: `'toggle' | 'show' | 'hide'`,
      default: `'toggle'`,
      description: 'What the button does. Use `hide` for a close button inside the popover.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The popover opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Panel background.' },
    { name: '--hl-border', description: 'Panel border.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
    { name: '--hl-overlay-shadow', description: 'Panel shadow.' },
  ],
  a11y: [
    'Buttons that use `popovertarget` get `aria-expanded` and `aria-controls` from the enhancer.',
    'A popover needs a name. Use `aria-label`, or `aria-labelledby` if it has a heading. The components set `role="dialog"` for you.',
    "The rest of the page stays usable while it's open. If people have to respond before going on, use a [Modal](/components/modal).",
  ],
  keyboard: [
    { keys: 'Enter / Space', action: 'On the button, open or close the popover.' },
    { keys: 'Tab', action: 'Move into the popover.' },
    { keys: 'Esc', action: 'Close it and return to the button.' },
  ],
  related: ['tooltip', 'dropdown', 'modal'],
};
