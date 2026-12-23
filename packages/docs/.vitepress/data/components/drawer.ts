import type { ComponentDoc } from '../types';
import { openProps, snippets, unless } from './_util';

export const drawer: ComponentDoc = {
  slug: 'drawer',
  name: 'Drawer',
  category: 'Actions & Overlays',
  importName: 'Drawer',
  summary: 'A panel that slides in from the side of the page.',
  description:
    "A panel that slides in from the side, for things like settings, filters, or a cart. It's the same native `<dialog>` as a [Modal](/components/modal) and works the same way.",
  withoutJs: 'Opens, closes, and holds focus',
  native: '<dialog>',
  cssFile: 'drawer.css',
  enhancer: { fn: 'enhanceDrawer', subpath: '@hydrateless/enhancers/drawer' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description:
        'Sides follow the reading direction. `end` is the right edge in English and the left edge in Arabic. Press **LTR** above the preview to see it flip.',
      layout: 'center',
      knobs: [
        { id: 'side', type: 'select', label: 'Side', options: ['end', 'start'], default: 'end' },
      ],
      render: (v) =>
        `<button class="hl-button" command="show-modal" commandfor="settings-drawer">Open drawer</button>
<dialog class="hl-drawer" id="settings-drawer" data-hl-drawer${unless('end', 'data-hl-side', v.side)} closedby="any" aria-labelledby="settings-title">
  <div class="hl-drawer-header" id="settings-title">Settings</div>
  <div class="hl-drawer-body">
    <label class="hl-switch"><input type="checkbox" role="switch" checked /><span>Email notifications</span></label>
  </div>
  <div class="hl-drawer-footer">
    <button class="hl-button" data-hl-variant="outline" command="close" commandfor="settings-drawer">Close</button>
  </div>
</dialog>`,
      code: snippets({
        use: ['Drawer', 'DrawerBody', 'DrawerFooter', 'DrawerHeader', 'DrawerTrigger', 'Switch'],
        markup: (v) =>
          `<DrawerTrigger target="settings-drawer" className="hl-button">Open drawer</DrawerTrigger>
<Drawer id="settings-drawer"${unless('end', 'side', v.side)}>
  <DrawerHeader>Settings</DrawerHeader>
  <DrawerBody>
    <Switch $on>Email notifications</Switch>
  </DrawerBody>
  <DrawerFooter>
    <DrawerTrigger target="settings-drawer" command="close" className="hl-button" data-hl-variant="outline">
      Close
    </DrawerTrigger>
  </DrawerFooter>
</Drawer>`,
        tweak: {
          react: (markup) => markup.replace('$on', 'defaultChecked'),
          vue: (markup) => markup.replace('$on', 'model-value'),
          svelte: (markup) => markup.replace('$on', 'defaultChecked'),
        },
      }),
    },
  ],
  props: [
    ...openProps({
      what: 'Whether the drawer is showing',
      initial: 'Open the drawer when the component mounts.',
      change: 'Called after the drawer opens or closes, whatever closed it.',
    }),
    {
      name: 'side',
      type: `'start' | 'end'`,
      default: `'end'`,
      description: 'The edge it slides in from, relative to the reading direction.',
    },
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Close the drawer on a click outside. `Esc` works either way.',
    },
    {
      name: 'DrawerTrigger.target',
      type: 'string',
      required: true,
      description: 'The `id` of the drawer.',
    },
    {
      name: 'DrawerTrigger.command',
      type: `'show-modal' | 'close'`,
      default: `'show-modal'`,
      description: 'Whether the button opens or closes the drawer.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The drawer opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Panel background.' },
    { name: '--hl-scrim', description: 'The shade over the page.' },
    { name: '--hl-overlay-inline-size', description: 'Panel width.' },
    { name: '--hl-overlay-shadow', description: 'Panel shadow.' },
  ],
  a11y: [
    "The page behind the drawer is inert while it's open, and focus returns to the button when it closes.",
    'The drawer is named by `aria-labelledby`, or by its `.hl-drawer-header` when you leave that out.',
    'With reduced motion turned on, the drawer appears without sliding.',
  ],
  keyboard: [
    { keys: 'Enter / Space', action: 'On the button, open the drawer.' },
    { keys: 'Tab / Shift + Tab', action: 'Move through the controls in the drawer.' },
    { keys: 'Esc', action: 'Close it and return to the button.' },
  ],
  related: ['modal', 'popover'],
};
