import type { ComponentDoc } from '../types';
import { attr, checkedProps, escapeHtml, snippets } from './_util';

export const switchToggle: ComponentDoc = {
  slug: 'switch',
  name: 'Switch',
  category: 'Forms',
  importName: 'Switch',
  summary: 'An on/off toggle built on a native checkbox.',
  description:
    'A native checkbox that looks and announces itself like a switch. Use it for settings that take effect right away, and a [checkbox](/components/checkbox) for choices that wait for a submit button.',
  native: '<input type="checkbox">',
  cssFile: 'switch.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      layout: 'center',
      knobs: [
        { id: 'label', type: 'text', label: 'Label', default: 'Enable notifications' },
        { id: 'checked', type: 'boolean', label: 'Checked', default: true },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<label class="hl-switch">
  <input type="checkbox" role="switch"${attr('checked', v.checked)}${attr('disabled', v.disabled)} />
  <span>${escapeHtml(v.label)}</span>
</label>`,
      code: snippets({
        use: ['Switch'],
        model: { prop: 'checked', as: 'enabled', initial: (v) => String(v.checked) },
        markup: (v) =>
          `<Switch $model${attr('disabled', v.disabled)}>${escapeHtml(v.label)}</Switch>`,
      }),
    },
  ],
  props: checkedProps,
  tokens: [
    { name: '--hl-primary', description: 'Track when on.' },
    { name: '--hl-border-strong', description: 'Track when off.' },
    { name: '--hl-surface', description: 'Thumb.' },
    { name: '--hl-focus-ring', description: 'Focus outline.' },
  ],
  a11y: [
    'With `role="switch"`, screen readers say "on" and "off" instead of "checked" and "not checked."',
    'Write the label as the thing being controlled, such as "Notifications." It shouldn\'t change with the state.',
  ],
  keyboard: [{ keys: 'Space', action: 'Turn it on or off.' }],
  related: ['checkbox', 'segmented-control', 'field'],
};
