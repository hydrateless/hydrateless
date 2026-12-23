import type { ComponentDoc } from '../types';
import { snippets, valueProps } from './_util';

export const accordion: ComponentDoc = {
  slug: 'accordion',
  name: 'Accordion',
  category: 'Disclosure',
  importName: 'Accordion',
  summary: 'A stack of sections that open and close.',
  description:
    'A stack of native `<details>` elements drawn as one component. Each section opens and closes by itself. The enhancer keeps one open at a time and adds arrow keys.',
  withoutJs: 'Every section opens and closes',
  native: '<details>',
  cssFile: 'accordion.css',
  enhancer: { fn: 'enhanceAccordion', subpath: '@hydrateless/enhancers/accordion' },
  demos: [
    {
      id: 'default',
      title: 'One at a time',
      description:
        'Opening a section closes the last one. Turn JavaScript off, and each section works on its own.',
      layout: 'fill',
      render: () =>
        `<div class="hl-accordion" data-hl-accordion>
  <details data-hl-value="what" open>
    <summary>What is Hydrateless?</summary>
    <div class="hl-accordion-panel">Accessible HTML and CSS, with small scripts where they help.</div>
  </details>
  <details data-hl-value="js">
    <summary>Does it need JavaScript?</summary>
    <div class="hl-accordion-panel">Most components don't. The rest still do the basics without it.</div>
  </details>
  <details data-hl-value="theme">
    <summary>Can I change how it looks?</summary>
    <div class="hl-accordion-panel">Yes. Every color, radius, and space is a CSS variable.</div>
  </details>
</div>`,
      code: snippets({
        use: ['Accordion', 'AccordionItem'],
        model: { prop: 'value', as: 'open', initial: `['what']` },
        markup: () =>
          `<Accordion $model>
  <AccordionItem value="what" title="What is Hydrateless?">
    Accessible HTML and CSS, with small scripts where they help.
  </AccordionItem>
  <AccordionItem value="js" title="Does it need JavaScript?">
    Most components don't. The rest still do the basics without it.
  </AccordionItem>
  <AccordionItem value="theme" title="Can I change how it looks?">
    Yes. Every color, radius, and space is a CSS variable.
  </AccordionItem>
</Accordion>`,
        tweak: { react: (markup) => markup.replace(/ title=/g, ' summary=') },
      }),
    },
    {
      id: 'multiple',
      title: 'Several at once',
      description: 'Add `data-hl-allow-multiple`, or `allowMultiple` in the components.',
      layout: 'fill',
      render: () =>
        `<div class="hl-accordion" data-hl-accordion data-hl-allow-multiple>
  <details open>
    <summary>Shipping</summary>
    <div class="hl-accordion-panel">Orders leave the warehouse within two days.</div>
  </details>
  <details open>
    <summary>Returns</summary>
    <div class="hl-accordion-panel">Send anything back within 30 days.</div>
  </details>
</div>`,
      code: snippets({
        use: ['Accordion', 'AccordionItem'],
        model: { prop: 'value', as: 'open', initial: `['shipping', 'returns']` },
        markup: () =>
          `<Accordion $model allowMultiple>
  <AccordionItem value="shipping" title="Shipping">
    Orders leave the warehouse within two days.
  </AccordionItem>
  <AccordionItem value="returns" title="Returns">
    Send anything back within 30 days.
  </AccordionItem>
</Accordion>`,
        tweak: { react: (markup) => markup.replace(/ title=/g, ' summary=') },
      }),
    },
  ],
  props: [
    ...valueProps({
      type: 'string[]',
      what: 'The open sections',
      initial: 'The sections open at first.',
      change: 'Called with the open sections, in page order, after every change.',
    }),
    {
      name: 'allowMultiple',
      type: 'boolean',
      default: 'false',
      description: 'Let several sections stay open.',
    },
    {
      name: 'AccordionItem.value',
      type: 'string',
      default: 'Position',
      description: 'Identifies the section in `value`.',
    },
    {
      name: 'AccordionItem.summary',
      type: 'ReactNode',
      required: true,
      only: ['react'],
      description: 'The heading of the section.',
    },
    {
      name: 'AccordionItem.title',
      type: 'string',
      only: ['vue', 'svelte'],
      description:
        'The heading of the section. Use the `summary` slot or snippet for more than text.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: string[] }',
      description: 'A section opened or closed. `value` lists the open ones.',
    },
  ],
  tokens: [
    { name: '--hl-border', description: 'Outer border and the lines between sections.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
    { name: '--hl-focus-ring', description: 'Focus outline on a heading.' },
  ],
  a11y: [
    'The browser announces each `<summary>` as a control that is expanded or collapsed, so no ARIA is needed.',
    'Find in page works too. Browsers that can search closed `<details>` elements open the matching section.',
    'If the sections need to show up in the heading outline, put an `<h3>` inside each `<summary>`.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the next heading, or into an open section.' },
    { keys: 'Enter / Space', action: 'Open or close the section.' },
    { keys: 'Down / Up', action: 'Move between headings (with JavaScript).' },
    { keys: 'Home / End', action: 'Move to the first or last heading (with JavaScript).' },
  ],
  related: ['disclosure', 'tabs'],
};
