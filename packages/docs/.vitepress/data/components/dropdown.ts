import type { ComponentDoc } from '../types';
import { PLACEMENT, openProps, snippets } from './_util';

const logSelection = `const run = (value) => console.log(value);`;

export const dropdown: ComponentDoc = {
  slug: 'dropdown',
  name: 'Dropdown Menu',
  category: 'Actions & Overlays',
  importName: 'Dropdown',
  summary: 'A button that opens a menu of actions.',
  description:
    'A button that opens a menu of actions, built on the native Popover API. The browser opens it, closes it, and keeps it above the page. The enhancer adds menu roles, arrow keys, and typing to find an item.',
  withoutJs: 'Opens and closes',
  native: '[popover]',
  cssFile: 'dropdown.css',
  enhancer: { fn: 'enhanceDropdown', subpath: '@hydrateless/enhancers/dropdown' },
  demos: [
    {
      id: 'default',
      title: 'Actions',
      description:
        'Open it with a click or `Down`, then use the arrow keys or type the first letter of an item.',
      layout: 'center',
      render: () =>
        `<div class="hl-dropdown" data-hl-dropdown>
  <button class="hl-button" data-hl-variant="outline" data-hl-dropdown-trigger popovertarget="actions-menu">Actions</button>
  <ul class="hl-dropdown-menu" id="actions-menu" data-hl-dropdown-menu popover>
    <li role="none"><button role="menuitem" data-hl-value="edit">Edit</button></li>
    <li role="none"><button role="menuitem" data-hl-value="duplicate">Duplicate</button></li>
    <li role="none"><button role="menuitem" data-hl-value="archive" disabled>Archive</button></li>
    <li role="separator" class="hl-dropdown-separator"></li>
    <li role="none"><button role="menuitem" data-hl-value="delete" data-hl-intent="danger">Delete</button></li>
  </ul>
</div>`,
      code: snippets({
        use: ['Dropdown', 'DropdownItem', 'DropdownMenu', 'DropdownSeparator', 'DropdownTrigger'],
        script: logSelection,
        markup: () =>
          `<Dropdown onSelect={run}>
  <DropdownTrigger className="hl-button" data-hl-variant="outline">Actions</DropdownTrigger>
  <DropdownMenu>
    <DropdownItem value="edit">Edit</DropdownItem>
    <DropdownItem value="duplicate">Duplicate</DropdownItem>
    <DropdownItem value="archive" disabled>Archive</DropdownItem>
    <DropdownSeparator />
    <DropdownItem value="delete" data-hl-intent="danger">Delete</DropdownItem>
  </DropdownMenu>
</Dropdown>`,
      }),
    },
    {
      id: 'checkable',
      title: 'Checkable items',
      description:
        'A `menuitemcheckbox` turns on and off. A `menuitemradio` unchecks the others in its group. `data-hl-close-on-select="false"` keeps the menu open while people change several.',
      layout: 'center',
      render: () =>
        `<div class="hl-dropdown" data-hl-dropdown data-hl-close-on-select="false">
  <button class="hl-button" data-hl-variant="outline" data-hl-dropdown-trigger popovertarget="view-menu">View</button>
  <ul class="hl-dropdown-menu" id="view-menu" data-hl-dropdown-menu popover>
    <li role="none">
      <ul role="group" aria-label="Layout">
        <li role="none"><button role="menuitemradio" aria-checked="true" data-hl-value="list">List</button></li>
        <li role="none"><button role="menuitemradio" aria-checked="false" data-hl-value="grid">Grid</button></li>
      </ul>
    </li>
    <li role="separator" class="hl-dropdown-separator"></li>
    <li role="none"><button role="menuitemcheckbox" aria-checked="false" data-hl-value="hidden">Show hidden files</button></li>
    <li role="none"><button role="menuitemcheckbox" aria-checked="true" data-hl-value="extensions">Show extensions</button></li>
  </ul>
</div>`,
      code: snippets({
        use: [
          'Dropdown',
          'DropdownGroup',
          'DropdownItem',
          'DropdownMenu',
          'DropdownSeparator',
          'DropdownTrigger',
        ],
        script: `const run = (value, item, checked) => console.log(value, checked);`,
        markup: () =>
          `<Dropdown closeOnSelect={false} onSelect={run}>
  <DropdownTrigger className="hl-button" data-hl-variant="outline">View</DropdownTrigger>
  <DropdownMenu>
    <DropdownGroup label="Layout">
      <DropdownItem role="menuitemradio" value="list" checked>List</DropdownItem>
      <DropdownItem role="menuitemradio" value="grid">Grid</DropdownItem>
    </DropdownGroup>
    <DropdownSeparator />
    <DropdownItem role="menuitemcheckbox" value="hidden">Show hidden files</DropdownItem>
    <DropdownItem role="menuitemcheckbox" value="extensions" checked>Show extensions</DropdownItem>
  </DropdownMenu>
</Dropdown>`,
      }),
    },
  ],
  props: [
    ...openProps({
      what: 'Whether the menu is showing',
      initial: 'Open the menu when the component mounts.',
      change: 'Called after the menu opens or closes.',
    }),
    {
      name: 'onSelect',
      type: '(value: string, item: HTMLElement, checked?: boolean) => void',
      description:
        "Called with the value of the chosen item, and its new state if it's checkable. In Vue, use `@select`.",
    },
    {
      name: 'closeOnSelect',
      type: 'boolean',
      default: 'true',
      description: 'Close the menu after someone chooses an item.',
    },
    {
      name: 'placement',
      type: PLACEMENT,
      default: `'bottom-start'`,
      description:
        'Where the menu goes in browsers without CSS anchor positioning. Add `-start` or `-end` to align it. Browsers with anchor positioning always open it below.',
    },
    {
      name: 'DropdownItem.value',
      type: 'string',
      default: 'Item text',
      description: 'What `onSelect` receives.',
    },
    {
      name: 'DropdownItem.role',
      type: `'menuitem' | 'menuitemcheckbox' | 'menuitemradio'`,
      default: `'menuitem'`,
      description: 'An action, a toggle, or one choice in a group.',
    },
    {
      name: 'DropdownItem.checked',
      type: 'boolean',
      default: 'false',
      description: 'Whether a checkable item starts out checked.',
    },
    {
      name: 'DropdownItem.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Skip the item in keyboard navigation and block choosing it.',
    },
    {
      name: 'DropdownGroup.label',
      type: 'string',
      description: 'Names the group for screen readers.',
    },
  ],
  events: [
    {
      name: 'hl:select',
      detail: '{ value: string, item: HTMLElement, checked?: boolean }',
      description: 'Someone chose an item. Call `preventDefault()` to keep the menu open.',
    },
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The menu opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Menu background.' },
    { name: '--hl-surface-2', description: 'Background of the hovered item.' },
    { name: '--hl-border', description: 'Menu border and separators.' },
    { name: '--hl-radius-lg', description: 'Corner radius of the menu.' },
    { name: '--hl-overlay-shadow', description: 'Menu shadow.' },
  ],
  a11y: [
    'The enhancer connects the button and menu with `aria-haspopup`, `aria-expanded`, and `aria-controls`, and names the menu after the button.',
    'Closing the menu with `Esc` or by choosing an item returns focus to the button. A click elsewhere leaves focus where the click went.',
    'Menus are for actions. For a list of links, use a [Popover](/components/popover) with ordinary links in it.',
  ],
  keyboard: [
    { keys: 'Enter / Space / Down', action: 'On the button, open the menu at the first item.' },
    { keys: 'Up', action: 'On the button, open the menu at the last item.' },
    { keys: 'Down / Up', action: 'In the menu, move between items.' },
    { keys: 'Home / End', action: 'Move to the first or last item.' },
    { keys: 'A to Z', action: 'Move to the next item that starts with what you type.' },
    { keys: 'Enter / Space', action: 'Choose the focused item.' },
    { keys: 'Esc', action: 'Close the menu and return to the button.' },
    { keys: 'Tab', action: 'Close the menu and move on.' },
  ],
  related: ['menu', 'popover', 'command-palette'],
};
