import type { ComponentDoc } from '../types';
import { attr, inputValueProps, snippets } from './_util';

export const slider: ComponentDoc = {
  slug: 'slider',
  name: 'Slider',
  category: 'Forms',
  importName: 'Slider',
  summary: 'A native range input, with an optional live readout.',
  description:
    'A native range input with matching track and thumb styles. The optional enhancer keeps a visible readout, the screen reader value, and the filled part of the track in sync.',
  withoutJs: 'Everything but the live readout',
  native: '<input type="range">',
  cssFile: 'slider.css',
  enhancer: { fn: 'enhanceSlider', subpath: '@hydrateless/enhancers/slider' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'column',
      knobs: [
        { id: 'value', type: 'number', label: 'Value', default: 50, min: 0, max: 100, step: 1 },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<input class="hl-slider" type="range" min="0" max="100" value="${v.value}" aria-label="Volume"${attr('disabled', v.disabled)} />`,
      code: snippets({
        use: ['Slider'],
        model: { prop: 'value', as: 'volume', initial: (v) => String(v.value) },
        markup: (v) =>
          `<Slider $model min={0} max={100} aria-label="Volume"${attr('disabled', v.disabled)} />`,
      }),
    },
    {
      id: 'output',
      title: 'Live readout',
      description:
        'Put the input and an `<output>` in a `data-hl-slider` wrapper. The enhancer writes the value to both on every move, and `data-hl-unit` adds the suffix.',
      layout: 'column',
      render: () =>
        `<label class="hl-label" for="volume">Volume</label>
<div class="hl-slider-group" data-hl-slider data-hl-unit="%">
  <input class="hl-slider" type="range" id="volume" min="0" max="100" value="35" />
  <output for="volume">35%</output>
</div>`,
    },
  ],
  props: [
    ...inputValueProps('number | string'),
    { name: 'min', type: 'number', default: '0', description: 'The lowest value.' },
    { name: 'max', type: 'number', default: '100', description: 'The highest value.' },
    { name: 'step', type: 'number', default: '1', description: 'The distance between values.' },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: number }',
      description: 'An enhanced slider moved. It fires on every input, not only on release.',
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Thumb and the filled part of the track.' },
    { name: '--hl-surface-3', description: 'The rest of the track.' },
    { name: '--hl-focus-shadow', description: 'Halo around the focused thumb.' },
    {
      name: '--hl-slider-progress',
      description:
        'How far the fill reaches, as a percentage. The enhancer sets it. Firefox fills the track by itself.',
    },
  ],
  a11y: [
    'The browser exposes the value, minimum, maximum, and step.',
    'When the number needs a unit, use the enhancer. It sets `aria-valuetext`, so a screen reader says "35%" and not just "35."',
    'Sliders are hard to set to an exact value. If precision matters, offer a number input too.',
  ],
  keyboard: [
    { keys: 'Up / Right', action: 'Raise the value by one step.' },
    { keys: 'Down / Left', action: 'Lower the value by one step.' },
    { keys: 'PageUp / PageDown', action: 'Move by a larger step.' },
    { keys: 'Home / End', action: 'Jump to the minimum or maximum.' },
  ],
  related: ['progress', 'input', 'field'],
};
