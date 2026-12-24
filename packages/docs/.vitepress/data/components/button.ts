import type { ComponentDoc } from '../types';
import { INTENTS, attr, escapeHtml, snippets, unless } from './_util';

export const button: ComponentDoc = {
  slug: 'button',
  name: 'Button',
  category: 'Forms',
  importName: 'Button',
  summary: 'A native button with five variants and six intents.',
  description:
    'A native `<button>` with styles for emphasis, meaning, and size. The browser supplies the focus, keyboard, and form behavior, so there is nothing to enhance.',
  native: '<button>',
  cssFile: 'button.css',
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description: 'Every option is an attribute in HTML and a prop in the framework components.',
      layout: 'center',
      knobs: [
        { id: 'label', type: 'text', label: 'Label', default: 'Save changes' },
        { id: 'intent', type: 'select', label: 'Intent', options: INTENTS, default: 'primary' },
        {
          id: 'variant',
          type: 'select',
          label: 'Variant',
          options: ['solid', 'soft', 'outline', 'ghost', 'link'],
          default: 'solid',
        },
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
        { id: 'block', type: 'boolean', label: 'Full width', default: false },
        { id: 'loading', type: 'boolean', label: 'Loading', default: false },
        { id: 'disabled', type: 'boolean', label: 'Disabled', default: false },
      ],
      render: (v) =>
        `<button class="hl-button"${unless('neutral', 'data-hl-intent', v.intent)}${unless('solid', 'data-hl-variant', v.variant)}${unless('md', 'data-hl-size', v.size)}${attr('data-hl-block', v.block)}${attr('data-hl-loading', v.loading)}${attr('aria-busy', v.loading ? 'true' : '')}${attr('disabled', v.disabled || v.loading)}>${escapeHtml(v.label)}</button>`,
      code: snippets({
        use: ['Button'],
        markup: (v) =>
          `<Button${unless('neutral', 'intent', v.intent)}${unless('solid', 'variant', v.variant)}${unless('md', 'size', v.size)}${attr('block', v.block)}${attr('loading', v.loading)}${attr('disabled', v.disabled)}>${escapeHtml(v.label)}</Button>`,
      }),
    },
    {
      id: 'variants',
      title: 'Variants',
      description: 'Each variant works with every intent. Use one solid button per view.',
      layout: 'row',
      render: () =>
        `<button class="hl-button" data-hl-intent="primary">Publish</button>
<button class="hl-button" data-hl-variant="soft" data-hl-intent="primary">Preview</button>
<button class="hl-button" data-hl-variant="outline">Save draft</button>
<button class="hl-button" data-hl-variant="ghost" data-hl-intent="danger">Discard</button>
<button class="hl-button" data-hl-variant="link" data-hl-intent="primary">View history</button>`,
      code: snippets({
        use: ['Button'],
        markup: () =>
          `<Button intent="primary">Publish</Button>
<Button variant="soft" intent="primary">Preview</Button>
<Button variant="outline">Save draft</Button>
<Button variant="ghost" intent="danger">Discard</Button>
<Button variant="link" intent="primary">View history</Button>`,
      }),
    },
    {
      id: 'icon',
      title: 'Icons and loading',
      description:
        'Icon buttons are square and need an `aria-label`. In plain HTML, the loading style goes with `disabled` and `aria-busy`. The components set both for you.',
      layout: 'row',
      render: () =>
        `<button class="hl-button" data-hl-intent="primary" data-hl-icon aria-label="Add">+</button>
<button class="hl-button" data-hl-intent="primary" data-hl-loading disabled aria-busy="true">Saving</button>`,
      code: snippets({
        use: ['Button'],
        markup: () =>
          `<Button intent="primary" icon aria-label="Add">+</Button>
<Button intent="primary" loading>Saving</Button>`,
      }),
    },
    {
      id: 'group',
      title: 'Button group',
      description: 'Wrap related buttons in `.hl-button-group` to join their edges.',
      layout: 'row',
      render: () =>
        `<div class="hl-button-group" role="group" aria-label="History">
  <button class="hl-button" data-hl-variant="outline">Undo</button>
  <button class="hl-button" data-hl-variant="outline">Redo</button>
</div>`,
      code: snippets({
        use: ['Button'],
        markup: () =>
          `<div className="hl-button-group" role="group" aria-label="History">
  <Button variant="outline">Undo</Button>
  <Button variant="outline">Redo</Button>
</div>`,
      }),
    },
  ],
  props: [
    {
      name: 'intent',
      type: `'neutral' | 'primary' | 'danger' | 'success' | 'warning' | 'info'`,
      default: `'neutral'`,
      description: 'The color, by meaning.',
    },
    {
      name: 'variant',
      type: `'solid' | 'soft' | 'outline' | 'ghost' | 'link'`,
      default: `'solid'`,
      description: 'How much the button stands out.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Height, padding, and font size.',
    },
    {
      name: 'type',
      type: `'button' | 'submit' | 'reset'`,
      default: `'button'`,
      description:
        'The native button type. The components default to `button`, so set `submit` on the one that sends a form.',
    },
    {
      name: 'block',
      type: 'boolean',
      default: 'false',
      description: 'Fill the width of the container.',
    },
    {
      name: 'icon',
      type: 'boolean',
      default: 'false',
      description: 'Make the button square, for a single icon.',
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'Show a spinner, set `aria-busy`, and disable the button.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: 'false',
      description: 'Block clicks and take the button out of the tab order.',
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Background of a solid primary button.' },
    { name: '--hl-primary-fg', description: 'Text on a solid primary button.' },
    { name: '--hl-primary-hover', description: 'Hovered background of a solid primary button.' },
    { name: '--hl-primary-subtle', description: 'Background of a soft primary button.' },
    { name: '--hl-border-strong', description: 'Border of the outline variant.' },
    { name: '--hl-radius-md', description: 'Corner radius.' },
    { name: '--hl-control-height-md', description: 'Default height.' },
    { name: '--hl-focus-ring', description: 'Focus outline.' },
  ],
  a11y: [
    'A plain HTML `<button>` inside a form submits it by default. Add `type="button"` when it shouldn\'t.',
    'An icon-only button has no text to announce, so give it an `aria-label`.',
    'A disabled button leaves the tab order. If people need to know why an action is unavailable, keep it enabled and explain when they try.',
  ],
  keyboard: [{ keys: 'Enter / Space', action: 'Activate the button.' }],
  related: ['badge', 'segmented-control', 'dropdown'],
};
