import type { ComponentDoc } from '../types';
import { attr, checkedProps, escapeHtml, snippets } from './_util';

export const checkbox: ComponentDoc = {
  slug: 'checkbox',
  name: 'Checkbox',
  category: 'Forms',
  importName: 'Checkbox',
  summary: 'A native checkbox, alone or in a group with select all.',
  description:
    'A native checkbox inside its own label, so the text is part of the click target. The optional enhancer adds a "select all" box to a group.',
  withoutJs: 'Everything but "select all"',
  native: '<input type="checkbox">',
  cssFile: 'checkbox.css',
  enhancer: { fn: 'enhanceCheckbox', subpath: '@hydrateless/enhancers/checkbox' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        { id: 'label', type: 'text', label: 'Label', default: 'Send me product news' },
        { id: 'checked', type: 'boolean', label: 'Checked', default: true },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<label class="hl-checkbox">
  <input type="checkbox"${attr('checked', v.checked)}${attr('disabled', v.disabled)} />
  <span>${escapeHtml(v.label)}</span>
</label>`,
      code: snippets({
        use: ['Checkbox'],
        model: { prop: 'checked', as: 'checked', initial: (v) => String(v.checked) },
        markup: (v) =>
          `<Checkbox $model${attr('disabled', v.disabled)}>${escapeHtml(v.label)}</Checkbox>`,
      }),
    },
    {
      id: 'group',
      title: 'Group with select all',
      description:
        "The first box follows the others: checked when they all are, and mixed when only some are. The framework components don't include this. Attach it to your own markup with `useEnhancer`.",
      layout: 'column',
      render: () =>
        `<fieldset class="hl-fieldset" data-hl-checkbox-group>
  <legend class="hl-legend">Notify me about</legend>
  <label class="hl-checkbox">
    <input type="checkbox" data-hl-checkbox-all data-hl-indeterminate />
    <span>Everything</span>
  </label>
  <label class="hl-checkbox">
    <input type="checkbox" value="mentions" checked />
    <span>Mentions</span>
  </label>
  <label class="hl-checkbox">
    <input type="checkbox" value="replies" />
    <span>Replies</span>
  </label>
  <label class="hl-checkbox">
    <input type="checkbox" value="digest" />
    <span>Weekly digest</span>
  </label>
</fieldset>`,
    },
  ],
  props: checkedProps,
  events: [
    {
      name: 'hl:change',
      detail: '{ value: string[] }',
      description: 'An enhanced group changed. `value` lists the checked boxes.',
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Fill when checked.' },
    { name: '--hl-primary-fg', description: 'Check mark.' },
    { name: '--hl-border-strong', description: 'Border when unchecked.' },
    { name: '--hl-radius-sm', description: 'Corner radius.' },
  ],
  a11y: [
    'Put related checkboxes in a `<fieldset>` with a `<legend>`, so the group has a name.',
    'The "select all" box uses the native `indeterminate` state, which screen readers announce as mixed.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the next checkbox.' },
    { keys: 'Space', action: 'Check or clear it.' },
  ],
  related: ['switch', 'radio-group', 'field'],
};
