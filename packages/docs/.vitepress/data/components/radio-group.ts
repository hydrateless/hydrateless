import type { ComponentDoc } from '../types';
import { snippets, unless, valueProps } from './_util';

export const radioGroup: ComponentDoc = {
  slug: 'radio-group',
  name: 'Radio Group',
  category: 'Forms',
  importName: 'RadioGroup',
  summary: 'Native radios for picking one of a few options.',
  description:
    'Native radios in a labeled group. Because they share a `name`, the browser allows only one selection and handles the arrow keys.',
  native: '<input type="radio">',
  cssFile: 'radio-group.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        {
          id: 'orientation',
          type: 'select',
          label: 'Orientation',
          options: ['vertical', 'horizontal'],
          default: 'vertical',
        },
      ],
      render: (v) =>
        `<div class="hl-radio-group" role="radiogroup" aria-label="Plan"${unless('vertical', 'data-hl-orientation', v.orientation)}>
  <label class="hl-radio"><input type="radio" name="plan" value="free" checked /><span>Free</span></label>
  <label class="hl-radio"><input type="radio" name="plan" value="pro" /><span>Pro</span></label>
  <label class="hl-radio"><input type="radio" name="plan" value="team" /><span>Team</span></label>
</div>`,
      code: snippets({
        use: ['RadioGroup', 'Radio'],
        model: { prop: 'value', as: 'plan', initial: `'free'` },
        markup: (v) =>
          `<RadioGroup $model aria-label="Plan"${unless('vertical', 'orientation', v.orientation)}>
  <Radio value="free">Free</Radio>
  <Radio value="pro">Pro</Radio>
  <Radio value="team">Team</Radio>
</RadioGroup>`,
      }),
    },
  ],
  props: [
    ...valueProps({
      type: 'string',
      what: 'The selected value',
      initial: 'The option selected at first.',
      change: 'Called with the new value when the selection changes.',
    }),
    {
      name: 'name',
      type: 'string',
      default: 'Generated',
      description: 'The form field name shared by every radio.',
    },
    {
      name: 'orientation',
      type: `'vertical' | 'horizontal'`,
      default: `'vertical'`,
      description: 'Stack the radios or lay them out in a row.',
    },
    {
      name: 'Radio.value',
      type: 'string',
      required: true,
      description: 'The value this radio stands for.',
    },
    {
      name: 'Radio.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Make this option unavailable.',
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Dot and border when selected.' },
    { name: '--hl-border-strong', description: 'Border when not selected.' },
    { name: '--hl-focus-ring', description: 'Focus outline.' },
  ],
  a11y: [
    'Name the group with `aria-label` or `aria-labelledby`, or put it in a `<fieldset>` with a `<legend>`.',
    '[Field](/components/field) labels a single control, so for a radio group use `Fieldset` instead.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the selected radio, then out of the group.' },
    { keys: 'Up / Down / Left / Right', action: 'Move to another radio and select it.' },
    { keys: 'Space', action: 'Select the focused radio.' },
  ],
  related: ['segmented-control', 'checkbox', 'select'],
};
