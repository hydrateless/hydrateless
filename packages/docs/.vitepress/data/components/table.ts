import type { ComponentDoc } from '../types';
import { attr, snippets, unless } from './_util';

export const table: ComponentDoc = {
  slug: 'table',
  name: 'Table',
  category: 'Data Display',
  importName: 'Table',
  summary: 'A native table that can stripe, scroll, and sort.',
  description:
    'A native `<table>` with options for stripes, hover, alignment, and density. The optional enhancer sorts the rows when someone clicks a heading.',
  withoutJs: 'Everything but sorting',
  native: '<table>',
  cssFile: 'table.css',
  enhancer: { fn: 'enhanceTable', subpath: '@hydrateless/enhancers/table' },
  demos: [
    {
      id: 'playground',
      title: 'Playground',
      description:
        'The wrapper lets a wide table scroll sideways on a small screen without stretching the page.',
      layout: 'fill',
      knobs: [
        { id: 'striped', type: 'boolean', label: 'Striped', default: true },
        { id: 'hover', type: 'boolean', label: 'Highlight on hover', default: true },
        { id: 'size', type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
      ],
      render: (v) =>
        `<div class="hl-table-wrapper" role="region" aria-label="Team" tabindex="0">
  <table class="hl-table"${attr('data-hl-striped', v.striped)}${attr('data-hl-hover', v.hover)}${unless('md', 'data-hl-size', v.size)}>
    <thead>
      <tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col" data-hl-align="end">Commits</th></tr>
    </thead>
    <tbody>
      <tr><td>Ada Lovelace</td><td>Engineer</td><td data-hl-align="end">128</td></tr>
      <tr><td>Alan Turing</td><td>Researcher</td><td data-hl-align="end">96</td></tr>
      <tr><td>Grace Hopper</td><td>Admiral</td><td data-hl-align="end">204</td></tr>
    </tbody>
  </table>
</div>`,
      code: snippets({
        use: ['Table'],
        markup: (v) =>
          `<div className="hl-table-wrapper" role="region" aria-label="Team" tabIndex={0}>
  <Table${attr('striped', v.striped)}${attr('hover', v.hover)}${unless('md', 'size', v.size)}>
    <thead>
      <tr>
        <th scope="col">Name</th>
        <th scope="col">Role</th>
        <th scope="col" data-hl-align="end">Commits</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Ada Lovelace</td>
        <td>Engineer</td>
        <td data-hl-align="end">128</td>
      </tr>
      <tr>
        <td>Alan Turing</td>
        <td>Researcher</td>
        <td data-hl-align="end">96</td>
      </tr>
      <tr>
        <td>Grace Hopper</td>
        <td>Admiral</td>
        <td data-hl-align="end">204</td>
      </tr>
    </tbody>
  </Table>
</div>`,
        tweak: {
          vue: (markup) => markup.replace(':tab-index="0"', 'tabindex="0"'),
          svelte: (markup) => markup.replace('tabIndex={0}', 'tabindex="0"'),
        },
      }),
    },
    {
      id: 'sortable',
      title: 'Sortable',
      description:
        'Add `data-hl-table`, and `data-hl-sort` to each heading people can sort by. A cell sorts by its `data-hl-value` if it has one, which is how the dates stay in order here. In the framework components, put the same attributes on `Table` and use the auto-loader or `useEnhancer`.',
      layout: 'fill',
      render: () =>
        `<div class="hl-table-wrapper" role="region" aria-label="Team, sortable" tabindex="0">
  <table class="hl-table" data-hl-table data-hl-hover data-hl-default-value="commits:descending">
    <thead>
      <tr>
        <th scope="col" data-hl-sort="name">Name</th>
        <th scope="col">Role</th>
        <th scope="col" data-hl-sort="joined">Joined</th>
        <th scope="col" data-hl-sort="commits" data-hl-align="end">Commits</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Ada Lovelace</td><td>Engineer</td><td data-hl-value="2021-03-09">Mar 2021</td><td data-hl-align="end">128</td></tr>
      <tr><td>Alan Turing</td><td>Researcher</td><td data-hl-value="2019-11-23">Nov 2019</td><td data-hl-align="end">96</td></tr>
      <tr><td>Grace Hopper</td><td>Admiral</td><td data-hl-value="2020-06-01">Jun 2020</td><td data-hl-align="end">204</td></tr>
    </tbody>
  </table>
</div>`,
    },
  ],
  props: [
    { name: 'striped', type: 'boolean', default: 'false', description: 'Shade every other row.' },
    {
      name: 'hover',
      type: 'boolean',
      default: 'false',
      description: 'Highlight the row under the pointer.',
    },
    {
      name: 'size',
      type: `'sm' | 'md' | 'lg'`,
      default: `'md'`,
      description: 'Cell padding and font size.',
    },
    {
      name: 'align',
      type: `'start' | 'center' | 'end'`,
      default: `'start'`,
      description:
        'Alignment for the whole table. To align one column, put `data-hl-align` on its cells.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: `{ value: { column: string; direction: 'ascending' | 'descending' } | null }`,
      description: 'The sort changed. `null` means the original order.',
    },
  ],
  tokens: [
    { name: '--hl-border', description: 'Lines between rows.' },
    { name: '--hl-border-strong', description: 'Line below the headings.' },
    { name: '--hl-surface-2', description: 'Background of a striped row.' },
    { name: '--hl-primary', description: 'Hover tint and the sort arrow.' },
    { name: '--hl-fg-muted', description: 'Heading text.' },
  ],
  a11y: [
    'Use `<th scope="col">` for headings, so screen readers can say which column a cell is in.',
    'Give the scrolling wrapper a name, `role="region"`, and `tabindex="0"`, so people can scroll it with the keyboard.',
    'Sortable headings expose the current order through `aria-sort`.',
    "Align numbers to the end. They're easier to compare that way.",
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the next sortable heading.' },
    { keys: 'Enter / Space', action: 'Sort by that column, or reverse the order.' },
  ],
  related: ['pagination', 'card'],
};
