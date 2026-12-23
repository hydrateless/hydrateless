import type { ComponentDoc } from '../types';
import { snippets, unless, valueProps } from './_util';

export const segmentedControl: ComponentDoc = {
  slug: 'segmented-control',
  name: 'Segmented Control',
  category: 'Forms',
  importName: 'SegmentedControl',
  summary: 'A compact way to pick one of a few options.',
  description:
    'A row of native radios drawn as one control. It suits two to five short options, such as switching between views. The optional enhancer gives plain buttons the same behavior.',
  withoutJs: 'Everything, when built with radios',
  native: '<input type="radio">',
  cssFile: 'segmented-control.css',
  enhancer: { fn: 'enhanceSegmented', subpath: '@hydrateless/enhancers/segmented' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
      ],
      render: (v) =>
        `<div class="hl-segmented" role="radiogroup" aria-label="View"${unless('md', 'data-hl-size', v.size)}>
  <label class="hl-segmented-item"><input type="radio" name="view" value="list" checked /><span>List</span></label>
  <label class="hl-segmented-item"><input type="radio" name="view" value="board" /><span>Board</span></label>
  <label class="hl-segmented-item"><input type="radio" name="view" value="calendar" /><span>Calendar</span></label>
</div>`,
      code: snippets({
        use: ['SegmentedControl'],
        model: { prop: 'value', as: 'view', initial: `'list'` },
        script: `const options = [
  { label: 'List', value: 'list' },
  { label: 'Board', value: 'board' },
  { label: 'Calendar', value: 'calendar' },
];`,
        markup: (v) =>
          `<SegmentedControl $model options={options} aria-label="View"${unless('md', 'size', v.size)} />`,
      }),
    },
    {
      id: 'buttons',
      title: 'Button segments',
      description:
        "If the control changes the page and isn't part of a form, you can use buttons instead of radios. The enhancer gives them radio group semantics and arrow keys. `data-hl-value` names each option.",
      layout: 'center',
      render: () =>
        `<div class="hl-segmented" data-hl-segmented aria-label="Density">
  <button type="button" class="hl-segmented-item" data-hl-value="compact">Compact</button>
  <button type="button" class="hl-segmented-item" data-hl-value="cozy" aria-pressed="true">Cozy</button>
  <button type="button" class="hl-segmented-item" data-hl-value="comfortable">Comfortable</button>
</div>`,
    },
  ],
  props: [
    {
      name: 'options',
      type: '{ label: string; value: string; disabled?: boolean }[]',
      required: true,
      description: 'The segments, in order. In React, a label can be any node.',
    },
    ...valueProps({
      type: 'string',
      what: 'The selected value',
      initial: 'The option selected at first. Without it, the first option is.',
      change: 'Called with the new value when the selection changes.',
    }),
    {
      name: 'name',
      type: 'string',
      default: 'Generated',
      description: 'The form field name shared by the radios.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Padding and font size.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: string }',
      description:
        "The selection changed in `data-hl-segmented` markup. The framework components use native radios and don't emit it.",
    },
  ],
  tokens: [
    { name: '--hl-surface-2', description: 'Track background.' },
    { name: '--hl-surface', description: 'Selected segment.' },
    { name: '--hl-fg-muted', description: 'Text of the other segments.' },
    { name: '--hl-radius-lg', description: 'Corner radius of the track.' },
    { name: '--hl-radius-md', description: 'Corner radius of a segment.' },
  ],
  a11y: [
    'Name the group with an `aria-label` that says what the options control.',
    'To show and hide panels of content, use [Tabs](/components/tabs). They tell screen readers which panel belongs to which option.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the selected segment, then out of the group.' },
    { keys: 'Right / Down', action: 'Select the next segment.' },
    { keys: 'Left / Up', action: 'Select the previous segment.' },
    { keys: 'Home / End', action: 'Select the first or last segment (enhanced buttons only).' },
  ],
  related: ['radio-group', 'tabs', 'switch'],
};
