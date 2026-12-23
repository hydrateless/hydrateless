import type { ComponentDoc } from '../types';

export const pagination: ComponentDoc = {
  slug: 'pagination',
  name: 'Pagination',
  category: 'Navigation',
  importName: 'Pagination',
  summary: 'Links to the other pages of a long list.',
  description:
    'Links to the other pages of a long list. Real links work with no JavaScript. The optional enhancer changes pages in place, or builds the whole control from a page count.',
  withoutJs: 'Everything, when the pages have URLs',
  native: '<nav>',
  cssFile: 'pagination.css',
  enhancer: { fn: 'enhancePagination', subpath: '@hydrateless/enhancers/pagination' },
  demos: [
    {
      id: 'default',
      title: 'Links from the server',
      description:
        'Give each page a URL and mark the current one. These links go nowhere, but yours would load the next page.',
      layout: 'center',
      render: () =>
        `<nav class="hl-pagination" aria-label="Pagination">
  <ul>
    <li><a class="hl-pagination-item" href="?page=1" aria-label="Previous page">‹</a></li>
    <li><a class="hl-pagination-item" href="?page=1">1</a></li>
    <li><a class="hl-pagination-item" href="?page=2" aria-current="page">2</a></li>
    <li><a class="hl-pagination-item" href="?page=3">3</a></li>
    <li aria-hidden="true"><span class="hl-pagination-ellipsis">…</span></li>
    <li><a class="hl-pagination-item" href="?page=9">9</a></li>
    <li><a class="hl-pagination-item" href="?page=3" aria-label="Next page">›</a></li>
  </ul>
</nav>`,
    },
    {
      id: 'rendered',
      title: 'From a page count',
      description:
        'Leave the list empty, and the enhancer fills it from `data-hl-total`. The framework components take the same information as props.',
      layout: 'center',
      knobs: [
        { id: 'total', type: 'number', label: 'Total pages', default: 20, min: 1, max: 100 },
        { id: 'page', type: 'number', label: 'Current page', default: 10, min: 1, max: 100 },
        { id: 'siblings', type: 'number', label: 'Siblings', default: 1, min: 0, max: 3 },
      ],
      render: (v) =>
        `<nav class="hl-pagination" aria-label="Search results" data-hl-pagination data-hl-total="${v.total}" data-hl-default-value="${v.page}" data-hl-siblings="${v.siblings}">
  <ul></ul>
</nav>`,
      code: {
        react: (v) =>
          `import { useState } from 'react';
import { Pagination } from '@hydrateless/react';

export default function Example() {
  const [page, setPage] = useState(${v.page});
  return (
    <Pagination
      aria-label="Search results"
      page={page}
      count={${v.total}}${v.siblings === 1 ? '' : `\n      siblingCount={${v.siblings}}`}
      onPageChange={setPage}
    />
  );
}`,
        vue: (v) =>
          `<script setup>
import { ref } from 'vue';
import { Pagination } from '@hydrateless/vue';

const page = ref(${v.page});
</script>

<template>
  <Pagination v-model:page="page" :count="${v.total}"${v.siblings === 1 ? '' : ` :sibling-count="${v.siblings}"`} aria-label="Search results" />
</template>`,
        svelte: (v) =>
          `<script>
  import { Pagination } from '@hydrateless/svelte';

  let page = $state(${v.page});
</script>

<Pagination
  {page}
  count={${v.total}}${v.siblings === 1 ? '' : `\n  siblingCount={${v.siblings}}`}
  onPageChange={(next) => (page = next)}
  aria-label="Search results"
/>`,
      },
    },
    {
      id: 'in-place',
      title: 'Changing pages in place',
      description:
        'To enhance your own markup, put a page number, `prev`, `next`, `first`, or `last` in `data-hl-page`. The enhancer handles buttons and `#` links, and leaves real URLs alone.',
      layout: 'center',
      render: () =>
        `<nav class="hl-pagination" aria-label="Photos" data-hl-pagination>
  <ul>
    <li><button type="button" class="hl-pagination-item" data-hl-page="prev" aria-label="Previous page">‹</button></li>
    <li><button type="button" class="hl-pagination-item" data-hl-page="1" aria-current="page">1</button></li>
    <li><button type="button" class="hl-pagination-item" data-hl-page="2">2</button></li>
    <li><button type="button" class="hl-pagination-item" data-hl-page="3">3</button></li>
    <li><button type="button" class="hl-pagination-item" data-hl-page="next" aria-label="Next page">›</button></li>
  </ul>
</nav>`,
    },
  ],
  props: [
    {
      name: 'page',
      type: 'number',
      required: true,
      description: 'The current page, starting at 1. In Vue, use `v-model:page`.',
    },
    { name: 'count', type: 'number', required: true, description: 'How many pages there are.' },
    {
      name: 'onPageChange',
      type: '(page: number) => void',
      only: ['react', 'svelte'],
      description: 'Called when someone picks a page.',
    },
    {
      name: 'siblingCount',
      type: 'number',
      default: '1',
      description: 'How many pages to show on each side of the current one.',
    },
    {
      name: 'showControls',
      type: 'boolean',
      default: 'true',
      description: 'Show the previous and next buttons.',
    },
    {
      name: 'prevLabel',
      type: 'string',
      default: `'‹'`,
      description: 'What the previous button shows. In React, it can be any node.',
    },
    {
      name: 'nextLabel',
      type: 'string',
      default: `'›'`,
      description: 'What the next button shows. In React, it can be any node.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: number }',
      description:
        "The page changed in `data-hl-pagination` markup. The framework components don't emit it.",
    },
  ],
  tokens: [
    { name: '--hl-primary', description: 'Background of the current page.' },
    { name: '--hl-primary-fg', description: 'Number of the current page.' },
    { name: '--hl-surface-2', description: 'Background of a hovered page.' },
    { name: '--hl-control-block-size', description: 'Size of each item.' },
    { name: '--hl-radius-md', description: 'Corner radius.' },
  ],
  a11y: [
    'Name the `<nav>` after the list it controls, such as "Search results."',
    'Mark the current page with `aria-current="page"`, and label the arrows.',
    'After changing pages in place, move focus or scroll to the top of the list, so people land on the new content.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the next page link.' },
    { keys: 'Enter', action: 'Go to that page.' },
    { keys: 'Left / Right', action: 'Move between numbers (enhanced markup only).' },
    { keys: 'Home / End', action: 'Move to the first or last number (enhanced markup only).' },
  ],
  related: ['table', 'breadcrumb'],
};
