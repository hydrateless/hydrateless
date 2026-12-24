import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const commandPalette: ComponentDoc = {
  slug: 'command-palette',
  name: 'Command Palette',
  category: 'Actions & Overlays',
  importName: 'Command',
  summary: 'A searchable list of commands.',
  description:
    'A searchable list of commands that people can run without leaving the keyboard. Put it on the page, or put it in a `<dialog>` and give it a shortcut.',
  withoutJs: 'The full list, without search',
  native: '<input>',
  cssFile: 'command-palette.css',
  enhancer: { fn: 'enhanceCommand', subpath: '@hydrateless/enhancers/command' },
  demos: [
    {
      id: 'default',
      title: 'On the page',
      description:
        'Search for "new," or for "create," which matches the same command through its keywords. `Esc` clears the search.',
      layout: 'column',
      render: () =>
        `<div class="hl-command" data-hl-command>
  <input class="hl-command-input hl-input" data-hl-command-input aria-label="Command" placeholder="Type a command" />
  <div class="hl-command-empty" data-hl-command-empty hidden>No commands found.</div>
  <div class="hl-command-list" data-hl-command-list role="listbox" aria-label="Commands">
    <div class="hl-command-group" data-hl-command-group role="group" aria-labelledby="command-files">
      <div class="hl-command-group-label" id="command-files">Files</div>
      <div role="option" data-hl-value="new" data-hl-keywords="create">New file</div>
      <div role="option" data-hl-value="open">Open file</div>
    </div>
    <div class="hl-command-group" data-hl-command-group role="group" aria-labelledby="command-go">
      <div class="hl-command-group-label" id="command-go">Go to</div>
      <div role="option" data-hl-value="settings" data-hl-keywords="preferences">Settings</div>
      <div role="option" data-hl-value="docs">Documentation</div>
    </div>
  </div>
</div>`,
      code: snippets({
        use: [
          'Command',
          'CommandEmpty',
          'CommandGroup',
          'CommandInput',
          'CommandItem',
          'CommandList',
        ],
        script: `const run = (value) => console.log(value);`,
        markup: () =>
          `<Command onCommand={run}>
  <CommandInput aria-label="Command" placeholder="Type a command" />
  <CommandEmpty>No commands found.</CommandEmpty>
  <CommandList aria-label="Commands">
    <CommandGroup label="Files">
      <CommandItem value="new" keywords="create">New file</CommandItem>
      <CommandItem value="open">Open file</CommandItem>
    </CommandGroup>
    <CommandGroup label="Go to">
      <CommandItem value="settings" keywords="preferences">Settings</CommandItem>
      <CommandItem value="docs">Documentation</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
        tweak: {
          svelte: (markup) =>
            markup.replace(
              /^( *)<CommandGroup label="([^"]*)">/gm,
              '$1<CommandGroup>\n$1  {#snippet label()}$2{/snippet}',
            ),
        },
      }),
    },
    {
      id: 'dialog',
      title: 'In a dialog, with a shortcut',
      description:
        'Inside a `<dialog>`, `data-hl-hotkey="j"` opens the palette with `Ctrl + J`, or `Cmd + J` on a Mac. Running a command closes it.',
      layout: 'center',
      render: () =>
        `<button class="hl-button" data-hl-variant="outline" command="show-modal" commandfor="palette">
  Search commands <kbd class="hl-kbd">Ctrl J</kbd>
</button>
<dialog class="hl-modal" id="palette" closedby="any" aria-label="Commands">
  <div class="hl-command" data-hl-command data-hl-hotkey="j">
    <input class="hl-command-input hl-input" data-hl-command-input aria-label="Command" placeholder="Type a command" />
    <div class="hl-command-empty" data-hl-command-empty hidden>No commands found.</div>
    <div class="hl-command-list" data-hl-command-list role="listbox" aria-label="Commands">
      <div role="option" data-hl-value="new">New file</div>
      <div role="option" data-hl-value="open">Open file</div>
      <div role="option" data-hl-value="settings">Settings</div>
    </div>
  </div>
</dialog>`,
    },
  ],
  props: [
    {
      name: 'query',
      type: 'string',
      description:
        'The search text, when your own code controls it. In Vue, use `v-model:query`. In Svelte, use `bind:query`.',
    },
    {
      name: 'defaultQuery',
      type: 'string',
      default: `''`,
      description: 'The search text at first.',
    },
    {
      name: 'onQueryChange',
      type: '(query: string) => void',
      only: ['react', 'svelte'],
      description: 'Called whenever the search text changes.',
    },
    {
      name: 'onCommand',
      type: '(value: string, item: HTMLElement) => void',
      description: 'Called with the value of the command someone runs. In Vue, use `@command`.',
    },
    {
      name: 'hotkey',
      type: 'string',
      description:
        'A key that opens the surrounding `<dialog>` together with `Ctrl` or `Cmd`. It does nothing outside a dialog.',
    },
    {
      name: 'CommandGroup.label',
      type: 'string',
      description:
        "A heading for the group. In React, it can be any node. In Vue, it can also be a slot. In Svelte, it's a snippet.",
    },
    {
      name: 'CommandItem.value',
      type: 'string',
      required: true,
      description: 'What `onCommand` receives.',
    },
    {
      name: 'CommandItem.keywords',
      type: 'string',
      description: 'More words that should find this command.',
    },
    {
      name: 'CommandItem.icon',
      type: 'ReactNode',
      only: ['react'],
      description: "An icon before the label. In Vue it's a slot, and in Svelte it's a snippet.",
    },
    {
      name: 'CommandInput.styled',
      type: 'boolean',
      default: 'true',
      description: 'Apply the `hl-input` class. Turn it off to bring your own styles.',
    },
  ],
  events: [
    {
      name: 'hl:command',
      detail: '{ value: string, item: HTMLElement }',
      description: 'Someone ran a command. Call `preventDefault()` to keep the dialog open.',
    },
    { name: 'hl:change', detail: '{ value: string }', description: 'The search text changed.' },
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The surrounding dialog opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-overlay', description: 'Palette background.' },
    { name: '--hl-border', description: 'Line below the search input.' },
    { name: '--hl-primary-subtle', description: 'Background of the highlighted command.' },
    { name: '--hl-fg-muted', description: 'Group labels.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
  ],
  a11y: [
    'Focus stays in the search input, and `aria-activedescendant` points at the highlighted command.',
    'Label the input, the list, and the dialog if there is one.',
    'Every command should also be available somewhere else. Not everyone will find the palette.',
  ],
  keyboard: [
    { keys: 'Ctrl + key / Cmd + key', action: 'Open the surrounding dialog.' },
    { keys: 'Down / Up', action: 'Move through the commands.' },
    { keys: 'Home / End', action: 'Move to the first or last command.' },
    { keys: 'PageDown / PageUp', action: 'Move ten commands at a time.' },
    { keys: 'Enter', action: 'Run the highlighted command.' },
    { keys: 'Esc', action: "Clear the search. If it's already empty, close the dialog." },
  ],
  related: ['combobox', 'modal', 'dropdown'],
};
