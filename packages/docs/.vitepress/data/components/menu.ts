import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const menu: ComponentDoc = {
  slug: 'menu',
  name: 'Menu',
  category: 'Actions & Overlays',
  importName: 'Menu',
  summary: 'A menu bar with submenus, like the one in a desktop app.',
  description:
    'A menu bar with submenus to any depth, like the one at the top of a desktop app. Without JavaScript, submenus open on hover and focus. The enhancer adds arrow keys, typing to find an item, and checkable items.',
  withoutJs: 'Submenus open on hover and focus',
  native: '[popover]',
  cssFile: 'menu.css',
  enhancer: { fn: 'enhanceMenu', subpath: '@hydrateless/enhancers/menu' },
  demos: [
    {
      id: 'default',
      title: 'Editor menu bar',
      description:
        'Open **File** and press `Down` to reach **Export**, then `Right` to open its submenu. Moving along the bar while a menu is open switches menus.',
      layout: 'fill',
      render: () =>
        `<ul class="hl-menu" data-hl-menu role="menubar" aria-label="Editor">
  <li role="none">
    <button role="menuitem" data-hl-value="file">File</button>
    <ul role="menu" data-hl-submenu>
      <li role="none"><button role="menuitem" data-hl-value="new">New</button></li>
      <li role="none"><button role="menuitem" data-hl-value="open">Open</button></li>
      <li role="none">
        <button role="menuitem">Export</button>
        <ul role="menu" data-hl-submenu>
          <li role="none"><button role="menuitem" data-hl-value="export-pdf">PDF</button></li>
          <li role="none"><button role="menuitem" data-hl-value="export-png">PNG</button></li>
        </ul>
      </li>
      <li role="none"><button role="menuitem" data-hl-value="save-as" disabled>Save as</button></li>
    </ul>
  </li>
  <li role="none">
    <button role="menuitem" data-hl-value="view">View</button>
    <ul role="menu" data-hl-submenu>
      <li role="none"><button role="menuitemcheckbox" aria-checked="true" data-hl-value="sidebar">Sidebar</button></li>
      <li role="none"><button role="menuitemcheckbox" aria-checked="false" data-hl-value="minimap">Minimap</button></li>
    </ul>
  </li>
  <li role="none"><a role="menuitem" href="/guide/getting-started" data-hl-value="help">Help</a></li>
</ul>`,
      code: snippets({
        use: ['Menu', 'MenuItem', 'MenuSubmenu'],
        script: `const run = (value, item, checked) => console.log(value, checked);`,
        markup: () =>
          `<Menu aria-label="Editor" onSelect={run}>
  <MenuSubmenu label="File" value="file">
    <MenuItem value="new">New</MenuItem>
    <MenuItem value="open">Open</MenuItem>
    <MenuSubmenu label="Export">
      <MenuItem value="export-pdf">PDF</MenuItem>
      <MenuItem value="export-png">PNG</MenuItem>
    </MenuSubmenu>
    <MenuItem value="save-as" disabled>Save as</MenuItem>
  </MenuSubmenu>
  <MenuSubmenu label="View" value="view">
    <MenuItem role="menuitemcheckbox" value="sidebar" checked>Sidebar</MenuItem>
    <MenuItem role="menuitemcheckbox" value="minimap">Minimap</MenuItem>
  </MenuSubmenu>
  <MenuItem value="help" href="/guide/getting-started">Help</MenuItem>
</Menu>`,
      }),
    },
  ],
  props: [
    {
      name: 'value',
      type: 'string | null',
      description:
        'The open top-level submenu, or `null`, when your own code controls it. In Vue, use `v-model`. In Svelte, use `bind:value`.',
    },
    {
      name: 'defaultValue',
      type: 'string | null',
      default: 'null',
      description: 'The submenu to open when the component mounts.',
    },
    {
      name: 'onValueChange',
      type: '(value: string | null) => void',
      only: ['react', 'svelte'],
      description: 'Called when a different top-level submenu opens, or when they all close.',
    },
    {
      name: 'onSelect',
      type: '(value: string, item: HTMLElement, checked?: boolean) => void',
      description:
        "Called with the value of the chosen item, and its new state if it's checkable. In Vue, use `@select`.",
    },
    {
      name: 'orientation',
      type: `'horizontal' | 'vertical'`,
      default: `'horizontal'`,
      description:
        'Lay the top level out as a bar or a column. A column opens submenus to the side.',
    },
    {
      name: 'MenuSubmenu.label',
      type: 'string',
      description:
        'Text of the item that opens the submenu. In React, it can be any node. In Vue and Svelte, use the `trigger` slot or snippet for more than text.',
    },
    {
      name: 'MenuSubmenu.value',
      type: 'string',
      default: 'Position',
      description: "What the menu's own `value` is while this top-level submenu is open.",
    },
    {
      name: 'MenuSubmenu.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Block opening the submenu.',
    },
    {
      name: 'MenuItem.value',
      type: 'string',
      default: 'Item text',
      description: 'What `onSelect` receives.',
    },
    {
      name: 'MenuItem.href',
      type: 'string',
      description: 'Render a link instead of a button.',
    },
    {
      name: 'MenuItem.role',
      type: `'menuitem' | 'menuitemcheckbox' | 'menuitemradio'`,
      default: `'menuitem'`,
      description: 'An action, a toggle, or one choice in a group.',
    },
    {
      name: 'MenuItem.checked',
      type: 'boolean',
      default: 'false',
      description: 'Whether a checkable item starts out checked.',
    },
    {
      name: 'MenuItem.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Skip the item in keyboard navigation and block choosing it.',
    },
  ],
  events: [
    {
      name: 'hl:select',
      detail: '{ value: string, item: HTMLElement, checked?: boolean }',
      description:
        'Someone chose an item. Call `preventDefault()` to stop a link or keep the menu open.',
    },
    {
      name: 'hl:change',
      detail: '{ value: string | null }',
      description: 'A different top-level submenu opened, or they all closed.',
    },
  ],
  tokens: [
    { name: '--hl-overlay', description: 'Submenu background.' },
    { name: '--hl-surface-2', description: 'Background of the hovered or open item.' },
    { name: '--hl-border', description: 'Borders and separators.' },
    { name: '--hl-overlay-shadow', description: 'Submenu shadow.' },
    { name: '--hl-radius-lg', description: 'Corner radius of a submenu.' },
  ],
  a11y: [
    'The whole menu bar is one tab stop. Arrow keys do the rest.',
    'Give the menu bar an `aria-label`.',
    'Menu bars suit apps with many commands. For site navigation, a `<nav>` with a list of links is simpler and more familiar.',
  ],
  keyboard: [
    { keys: 'Left / Right', action: 'Move along the bar.' },
    { keys: 'Enter / Space / Down', action: 'Open a submenu at its first item.' },
    { keys: 'Up', action: 'From the bar, open a submenu at its last item.' },
    { keys: 'Down / Up', action: 'Move between items in a submenu.' },
    { keys: 'Right', action: 'Open a nested submenu, or move to the next menu in the bar.' },
    { keys: 'Left', action: 'Close a nested submenu, or move to the previous menu in the bar.' },
    { keys: 'Home / End', action: 'Move to the first or last item.' },
    { keys: 'A to Z', action: 'Move to the next item that starts with what you type.' },
    { keys: 'Esc', action: 'Close one level.' },
  ],
  related: ['dropdown', 'command-palette', 'breadcrumb'],
};
