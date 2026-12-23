import type { ComponentDoc } from '../types';
import { attr, inputValueProps, snippets, unless } from './_util';

export const input: ComponentDoc = {
  slug: 'input',
  name: 'Input',
  category: 'Forms',
  importName: 'Input',
  summary: 'A native text input.',
  description:
    'A native `<input>` with consistent borders, sizes, and error styling. Autofill, validation, and mobile keyboards work the way the browser intends.',
  native: '<input>',
  cssFile: 'input.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'column',
      knobs: [
        { id: 'placeholder', type: 'text', label: 'Placeholder', default: 'you@example.com' },
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
        { id: 'invalid', type: 'boolean', label: 'Invalid', default: false },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<input class="hl-input" type="email" aria-label="Email"${unless('md', 'data-hl-size', v.size)}${attr('placeholder', v.placeholder)}${attr('aria-invalid', v.invalid ? 'true' : '')}${attr('disabled', v.disabled)} />`,
      code: snippets({
        use: ['Input'],
        model: { prop: 'value', as: 'email', initial: `''` },
        markup: (v) =>
          `<Input $model type="email" aria-label="Email"${unless('md', 'size', v.size)}${attr('placeholder', v.placeholder)}${attr('invalid', v.invalid)}${attr('disabled', v.disabled)} />`,
      }),
    },
  ],
  props: [
    ...inputValueProps(),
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
    { name: '--hl-danger', description: 'Border when invalid.' },
    { name: '--hl-radius-md', description: 'Corner radius.' },
    { name: '--hl-control-height-md', description: 'Default height.' },
  ],
  a11y: [
    'Every input needs a label. The easiest way to get one, along with help and error text, is [Field](/components/field).',
    "Placeholder text disappears as soon as someone types, so don't use it as the label.",
    'The error border appears for `aria-invalid="true"`, so the look and the announcement can\'t drift apart.',
  ],
  related: ['field', 'textarea', 'select', 'combobox'],
};
