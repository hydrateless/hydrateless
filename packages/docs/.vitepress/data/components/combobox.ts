import type { ComponentDoc } from '../types';
import { openProps, snippets, valueProps } from './_util';

export const combobox: ComponentDoc = {
  slug: 'combobox',
  name: 'Combobox',
  category: 'Forms',
  importName: 'Combobox',
  summary: 'A text input that filters a list of options.',
  description:
    'A text input with a list of options that narrows as you type. Reach for it when a native [select](/components/select) would be too long to scan.',
  withoutJs: 'A text input that shows its options on focus',
  native: '<input>',
  cssFile: 'combobox.css',
  enhancer: { fn: 'enhanceCombobox', subpath: '@hydrateless/enhancers/combobox' },
  demos: [
    {
      id: 'default',
      title: 'Pick a fruit',
      description:
        'Type "gr" or press `Down`. Cherry is disabled, so the keyboard skips it. Selecting an option puts its `data-hl-value` in the input.',
      layout: 'column',
      render: () =>
        `<div class="hl-combobox" data-hl-combobox>
  <input class="hl-input" aria-label="Fruit" placeholder="Search fruit" />
  <ul role="listbox" aria-label="Fruit">
    <li role="option" data-hl-value="Apple">Apple</li>
    <li role="option" data-hl-value="Banana">Banana</li>
    <li role="option" data-hl-value="Cherry" aria-disabled="true">Cherry (out of season)</li>
    <li role="option" data-hl-value="Grape">Grape</li>
  </ul>
</div>`,
      code: snippets({
        use: ['Combobox', 'ComboboxInput', 'ComboboxList', 'ComboboxOption'],
        model: { prop: 'value', as: 'fruit', initial: `''` },
        markup: () =>
          `<Combobox $model>
  <ComboboxInput aria-label="Fruit" placeholder="Search fruit" />
  <ComboboxList aria-label="Fruit">
    <ComboboxOption value="Apple">Apple</ComboboxOption>
    <ComboboxOption value="Banana">Banana</ComboboxOption>
    <ComboboxOption value="Cherry" disabled>Cherry (out of season)</ComboboxOption>
    <ComboboxOption value="Grape">Grape</ComboboxOption>
  </ComboboxList>
</Combobox>`,
      }),
    },
  ],
  props: [
    ...valueProps({
      type: 'string',
      what: 'The selected value',
      initial: 'The value selected at first. It also fills the input.',
      change: "Called when someone selects an option. Typing alone doesn't trigger it.",
    }),
    ...openProps({
      what: 'Whether the list is showing',
      initial: 'Show the list when the component mounts.',
      change: 'Called after the list opens or closes.',
    }),
    {
      name: 'filter',
      type: 'boolean',
      default: 'true',
      description:
        "Hide options that don't match the text. Matching uses each option's `value`, so keep it close to the label.",
    },
    {
      name: 'autoHighlight',
      type: 'boolean',
      default: 'true',
      description: 'Highlight the first match while typing, so `Enter` selects it.',
    },
    {
      name: 'ComboboxInput.styled',
      type: 'boolean',
      default: 'true',
      description: 'Apply the `hl-input` class. Turn it off to bring your own styles.',
    },
    {
      name: 'ComboboxOption.value',
      type: 'string',
      required: true,
      description: 'The value to select, and the text that ends up in the input.',
    },
    {
      name: 'ComboboxOption.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Skip the option in keyboard navigation and block selecting it.',
    },
  ],
  events: [
    {
      name: 'hl:select',
      detail: '{ value: string, option: HTMLElement }',
      description:
        'Someone picked an option. Call `preventDefault()` to stop the value from changing.',
    },
    {
      name: 'hl:change',
      detail: '{ value: string }',
      description: 'The value changed.',
    },
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The list opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-overlay', description: 'List background.' },
    { name: '--hl-border', description: 'List border.' },
    { name: '--hl-overlay-shadow', description: 'List shadow.' },
    { name: '--hl-primary-subtle', description: 'Background of the highlighted option.' },
    { name: '--hl-primary-subtle-fg', description: 'Text of the highlighted option.' },
  ],
  a11y: [
    'The enhancer sets the combobox role and keeps `aria-expanded` and `aria-activedescendant` current. Focus stays in the input the whole time.',
    'Label both the input and the list.',
    'The input is a real form field, so whatever text it holds is what the form submits. Check it on the server.',
  ],
  keyboard: [
    { keys: 'Down / Up', action: 'Open the list, then move through the options.' },
    { keys: 'Alt + Down / Alt + Up', action: 'Open the list without moving the highlight.' },
    { keys: 'PageDown / PageUp', action: 'Move ten options at a time.' },
    { keys: 'Enter', action: 'Select the highlighted option.' },
    { keys: 'Esc', action: 'Close the list and keep the text.' },
    { keys: 'Tab', action: 'Close the list and move on.' },
    { keys: 'Home / End', action: 'Move the text cursor.' },
  ],
  related: ['select', 'command-palette', 'field'],
};
