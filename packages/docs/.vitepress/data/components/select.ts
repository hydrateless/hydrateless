import type { ComponentDoc } from '../types';
import { attr, inputValueProps, snippets, unless } from './_util';

export const select: ComponentDoc = {
  slug: 'select',
  name: 'Select',
  category: 'Forms',
  importName: 'Select',
  summary: 'A native select with a matching caret.',
  description:
    'A native `<select>` that matches the other form controls. It opens the platform picker people already know, including the full-screen one on phones.',
  native: '<select>',
  cssFile: 'select.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'column',
      knobs: [
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
        { id: 'invalid', type: 'boolean', label: 'Invalid', default: false },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<span class="hl-select-wrapper">
  <select class="hl-select" aria-label="Digest"${unless('md', 'data-hl-size', v.size)}${attr('aria-invalid', v.invalid ? 'true' : '')}${attr('disabled', v.disabled)}>
    <option value="daily">Every day</option>
    <option value="weekly" selected>Every week</option>
    <option value="never">Never</option>
  </select>
</span>`,
      code: snippets({
        use: ['Select'],
        model: { prop: 'value', as: 'digest', initial: `'weekly'` },
        markup: (v) =>
          `<Select $model aria-label="Digest"${unless('md', 'size', v.size)}${attr('invalid', v.invalid)}${attr('disabled', v.disabled)}>
  <option value="daily">Every day</option>
  <option value="weekly">Every week</option>
  <option value="never">Never</option>
</Select>`,
      }),
    },
  ],
  props: [
    ...inputValueProps(),
    {
      name: 'options',
      type: '{ label: ReactNode; value: string; disabled?: boolean }[]',
      only: ['react'],
      description: 'Render the options from data instead of writing `<option>` elements.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Height and font size. This replaces the native `size` attribute.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      default: 'false',
      description: 'Show the error border and set `aria-invalid`.',
    },
  ],
  tokens: [
    { name: '--hl-border-strong', description: 'Border at rest.' },
    { name: '--hl-ring', description: 'Border when focused.' },
    { name: '--hl-focus-shadow', description: 'Halo when focused.' },
    { name: '--hl-fg-muted', description: 'Caret color.' },
    { name: '--hl-radius-md', description: 'Corner radius.' },
    { name: '--hl-control-height-md', description: 'Default height.' },
  ],
  a11y: [
    'Give it a visible label, either with [Field](/components/field) or a `<label>` of your own.',
    'The wrapper draws the caret. It ignores clicks, so the whole control opens the picker.',
    'If people need to search a long list, use a [Combobox](/components/combobox) instead.',
  ],
  related: ['combobox', 'radio-group', 'field'],
};
