import type { ComponentDoc } from '../types';
import { attr, inputValueProps, snippets } from './_util';

export const textarea: ComponentDoc = {
  slug: 'textarea',
  name: 'Textarea',
  category: 'Forms',
  importName: 'Textarea',
  summary: 'A native multiline text input.',
  description:
    'A native `<textarea>` that matches the other form controls and can grow with its content using CSS alone.',
  native: '<textarea>',
  cssFile: 'textarea.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description:
        'Turn on autosize and type a few lines. It uses the CSS `field-sizing` property. Browsers without it keep the fixed height and the resize handle.',
      layout: 'column',
      knobs: [
        { id: 'autosize', type: 'boolean', label: 'Autosize', default: false },
        { id: 'invalid', type: 'boolean', label: 'Invalid', default: false },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<textarea class="hl-textarea" rows="3" aria-label="Message" placeholder="Write a message"${attr('data-hl-autosize', v.autosize)}${attr('aria-invalid', v.invalid ? 'true' : '')}${attr('disabled', v.disabled)}></textarea>`,
      code: snippets({
        use: ['Textarea'],
        model: { prop: 'value', as: 'message', initial: `''` },
        markup: (v) =>
          `<Textarea $model rows={3} aria-label="Message" placeholder="Write a message"${attr('autosize', v.autosize)}${attr('invalid', v.invalid)}${attr('disabled', v.disabled)} />`,
      }),
    },
  ],
  props: [
    ...inputValueProps(),
    {
      name: 'autosize',
      type: 'boolean',
      default: 'false',
      description: 'Grow with the content, up to 60 percent of the viewport height.',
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
  ],
  a11y: [
    'Give it a visible label, either with [Field](/components/field) or a `<label>` of your own.',
    'Vertical resizing stays on, so people can make room for a longer message.',
  ],
  related: ['input', 'field'],
};
