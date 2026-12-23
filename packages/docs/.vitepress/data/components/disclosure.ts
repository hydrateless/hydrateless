import type { ComponentDoc } from '../types';
import { openProps, snippets } from './_util';

export const disclosure: ComponentDoc = {
  slug: 'disclosure',
  name: 'Disclosure',
  category: 'Disclosure',
  importName: 'Disclosure',
  summary: 'One section that opens and closes.',
  description:
    'A single native `<details>` element for content people may want to skip. The browser does everything. The optional enhancer only tells your code when it opens or closes.',
  withoutJs: 'Everything',
  native: '<details>',
  cssFile: 'disclosure.css',
  enhancer: { fn: 'enhanceDisclosure', subpath: '@hydrateless/enhancers/disclosure' },
  demos: [
    {
      id: 'default',
      title: 'Extra details',
      layout: 'fill',
      render: () =>
        `<details class="hl-disclosure" data-hl-disclosure>
  <summary>What's included?</summary>
  <div class="hl-disclosure-panel">Unlimited projects, 5 GB of storage, and email support.</div>
</details>`,
      code: snippets({
        use: ['Disclosure'],
        markup: () =>
          `<Disclosure title="What's included?">
  Unlimited projects, 5 GB of storage, and email support.
</Disclosure>`,
        tweak: { react: (markup) => markup.replace(' title=', ' summary=') },
      }),
    },
    {
      id: 'exclusive',
      title: 'One open at a time',
      description:
        'Give several disclosures the same `name`, and the browser closes the others for you. No JavaScript is involved.',
      layout: 'stack',
      render: () =>
        `<details class="hl-disclosure" name="plans" open>
  <summary>Free</summary>
  <div class="hl-disclosure-panel">Three projects.</div>
</details>
<details class="hl-disclosure" name="plans">
  <summary>Pro</summary>
  <div class="hl-disclosure-panel">Unlimited projects.</div>
</details>`,
      code: snippets({
        use: ['Disclosure'],
        markup: () =>
          `<Disclosure name="plans" title="Free" defaultOpen>Three projects.</Disclosure>
<Disclosure name="plans" title="Pro">Unlimited projects.</Disclosure>`,
        tweak: { react: (markup) => markup.replace(/ title=/g, ' summary=') },
      }),
    },
  ],
  props: [
    {
      name: 'summary',
      type: 'ReactNode',
      required: true,
      only: ['react'],
      description: 'The text people click.',
    },
    {
      name: 'title',
      type: 'string',
      only: ['vue', 'svelte'],
      description: 'The text people click. Use the `summary` slot or snippet for more than text.',
    },
    ...openProps({
      what: 'Whether the section is open',
      initial: 'Start open.',
      change: 'Called after the section opens or closes.',
    }),
    {
      name: 'name',
      type: 'string',
      description: 'Groups disclosures so that only one stays open.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean }',
      description: 'The section opened or closed.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Background.' },
    { name: '--hl-border', description: 'Border.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
  ],
  a11y: [
    'The browser announces the `<summary>` as expanded or collapsed, so no ARIA is needed.',
    'Write a summary that says what\'s inside. "More" on its own doesn\'t help anyone decide.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the summary.' },
    { keys: 'Enter / Space', action: 'Open or close the section.' },
  ],
  related: ['accordion', 'tabs'],
};
