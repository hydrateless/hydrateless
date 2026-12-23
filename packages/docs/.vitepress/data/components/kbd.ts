import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const kbd: ComponentDoc = {
  slug: 'kbd',
  name: 'Kbd',
  category: 'Data Display',
  importName: 'Kbd',
  summary: 'A key on the keyboard.',
  description: 'A native `<kbd>` element drawn as a key, for showing shortcuts.',
  native: '<kbd>',
  cssFile: 'kbd.css',
  demos: [
    {
      id: 'default',
      title: 'A shortcut',
      description: 'Use one element per key.',
      layout: 'center',
      render: () =>
        `<span><kbd class="hl-kbd">Ctrl</kbd> + <kbd class="hl-kbd">Shift</kbd> + <kbd class="hl-kbd">P</kbd></span>`,
      code: snippets({
        use: ['Kbd'],
        markup: () => `<span>
  <Kbd>Ctrl</Kbd> + <Kbd>Shift</Kbd> + <Kbd>P</Kbd>
</span>`,
      }),
    },
  ],
  tokens: [
    { name: '--hl-surface-2', description: 'Key background.' },
    { name: '--hl-border-strong', description: 'Key border.' },
    { name: '--hl-radius-sm', description: 'Corner radius.' },
    { name: '--hl-font-mono', description: 'Font.' },
  ],
  a11y: [
    "Symbols such as ⌘ and ⇧ aren't read reliably. Write the name of the key, or add it with an `aria-label` on the element around the shortcut.",
  ],
  related: ['command-palette', 'tooltip'],
};
