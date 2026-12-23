import type { ComponentDoc } from '../types';
import { openProps, snippets } from './_util';

export const modal: ComponentDoc = {
  slug: 'modal',
  name: 'Modal',
  category: 'Actions & Overlays',
  importName: 'Modal',
  summary: 'A dialog that needs an answer before you go on.',
  description:
    'A native `<dialog>` that opens above the page and holds focus until it closes. Plain HTML buttons open and close it. The enhancer locks the page scroll behind it and tells your code when it opens or closes.',
  withoutJs: 'Opens, closes, and holds focus',
  native: '<dialog>',
  cssFile: 'modal.css',
  enhancer: { fn: 'enhanceModal', subpath: '@hydrateless/enhancers/modal' },
  demos: [
    {
      id: 'default',
      title: 'Confirm an action',
      description:
        'Close it with a button, `Esc`, or a click outside. With JavaScript off, the click outside needs a browser that supports `closedby`.',
      layout: 'center',
      render: () =>
        `<button class="hl-button" data-hl-intent="danger" command="show-modal" commandfor="delete-dialog">Delete project</button>
<dialog class="hl-modal" id="delete-dialog" data-hl-modal closedby="any" aria-labelledby="delete-title">
  <div class="hl-modal-header" id="delete-title">Delete this project?</div>
  <div class="hl-modal-body">Its 14 files go with it. You can't undo this.</div>
  <div class="hl-modal-footer">
    <button class="hl-button" data-hl-variant="ghost" command="close" commandfor="delete-dialog">Keep it</button>
    <button class="hl-button" data-hl-intent="danger" command="close" commandfor="delete-dialog">Delete</button>
  </div>
</dialog>`,
      code: snippets({
        use: ['Modal', 'ModalBody', 'ModalFooter', 'ModalHeader', 'ModalTrigger'],
        markup: () =>
          `<ModalTrigger target="delete-dialog" className="hl-button" data-hl-intent="danger">
  Delete project
</ModalTrigger>
<Modal id="delete-dialog">
  <ModalHeader>Delete this project?</ModalHeader>
  <ModalBody>Its 14 files go with it. You can't undo this.</ModalBody>
  <ModalFooter>
    <ModalTrigger target="delete-dialog" command="close" className="hl-button" data-hl-variant="ghost">
      Keep it
    </ModalTrigger>
    <ModalTrigger target="delete-dialog" command="close" className="hl-button" data-hl-intent="danger">
      Delete
    </ModalTrigger>
  </ModalFooter>
</Modal>`,
      }),
    },
  ],
  props: [
    ...openProps({
      what: 'Whether the dialog is showing',
      initial: 'Open the dialog when the component mounts.',
      change: 'Called after the dialog opens or closes, whatever closed it.',
    }),
    {
      name: 'closeOnBackdrop',
      type: 'boolean',
      default: 'true',
      description: 'Close the dialog on a click outside. `Esc` works either way.',
    },
    {
      name: 'ModalTrigger.target',
      type: 'string',
      required: true,
      description: 'The `id` of the dialog.',
    },
    {
      name: 'ModalTrigger.command',
      type: `'show-modal' | 'close'`,
      default: `'show-modal'`,
      description: 'Whether the button opens or closes the dialog.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The dialog opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Dialog background.' },
    { name: '--hl-scrim', description: 'The shade over the page.' },
    { name: '--hl-modal-inline-size', description: 'Dialog width.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
    { name: '--hl-overlay-shadow', description: 'Dialog shadow.' },
  ],
  a11y: [
    'The browser makes the page behind the dialog inert, so neither the keyboard nor a screen reader can wander into it.',
    'When it closes, focus returns to the button that opened it.',
    'Point `aria-labelledby` at the title. If you leave it out, the enhancer uses the `.hl-modal-header`.',
    'Opening with `command` needs a browser with Invoker Commands. See [Browser support](/guide/browser-support) for older ones.',
  ],
  keyboard: [
    { keys: 'Enter / Space', action: 'On the button, open the dialog.' },
    { keys: 'Tab / Shift + Tab', action: 'Move through the controls in the dialog.' },
    { keys: 'Esc', action: 'Close it and return to the button.' },
  ],
  related: ['drawer', 'popover', 'command-palette'],
};
