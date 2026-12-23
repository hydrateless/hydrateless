import type { ComponentDoc } from '../types';

export const toast: ComponentDoc = {
  slug: 'toast',
  name: 'Toast',
  category: 'Feedback',
  importName: 'ToastRegion',
  summary: 'A short message that goes away on its own.',
  description:
    'A short message in the corner that goes away on its own. Show one from a button with a data attribute, or from your code. Toasts need JavaScript, so keep anything essential on the page.',
  needsJs: true,
  withoutJs: 'Nothing appears',
  cssFile: 'toast.css',
  enhancer: { fn: 'enhanceToast', subpath: '@hydrateless/enhancers/toast' },
  demos: [
    {
      id: 'default',
      title: 'From a button',
      description:
        'The attributes on each button set the message, its color, and how many milliseconds it stays.',
      layout: 'row',
      render: () =>
        `<button class="hl-button" data-hl-variant="outline" data-hl-toast-trigger="Changes saved." data-hl-toast-intent="success">Save</button>
<button class="hl-button" data-hl-variant="outline" data-hl-toast-trigger="You've used 90% of your storage." data-hl-toast-intent="warning" data-hl-toast-duration="8000">Check storage</button>
<button class="hl-button" data-hl-variant="outline" data-hl-toast-trigger="The upload failed. Try again." data-hl-toast-intent="danger" data-hl-toast-duration="10000">Upload</button>
<div class="hl-toast-region" data-hl-toast-region></div>`,
      code: {
        react: () =>
          `import { Button, ToastRegion, useToast } from '@hydrateless/react';

export default function Example() {
  const toast = useToast();
  return (
    <>
      <Button
        variant="outline"
        onClick={() => toast.show('Changes saved.', { intent: 'success' })}
      >
        Save
      </Button>
      <ToastRegion />
    </>
  );
}`,
        vue: () =>
          `<script setup>
import { Button, ToastRegion, useToast } from '@hydrateless/vue';

const toast = useToast();
</script>

<template>
  <Button variant="outline" @click="toast.show('Changes saved.', { intent: 'success' })">
    Save
  </Button>
  <ToastRegion />
</template>`,
        svelte: () =>
          `<script>
  import { Button, ToastRegion, useToast } from '@hydrateless/svelte';

  const toast = useToast();
</script>

<Button variant="outline" onclick={() => toast.show('Changes saved.', { intent: 'success' })}>
  Save
</Button>
<ToastRegion />`,
      },
    },
  ],
  props: [
    {
      name: 'ToastRegion.duration',
      type: 'number',
      default: '5000',
      description:
        'How many milliseconds toasts stay by default. With `0`, they stay until dismissed.',
    },
    {
      name: 'ToastRegion.onOpenChange',
      type: '(open: boolean, toast: HTMLElement) => void',
      only: ['react', 'svelte'],
      description: 'Called after a toast appears or goes away.',
    },
    {
      name: 'toast.show()',
      type: `(message: string, options?: { intent?: 'info' | 'success' | 'warning' | 'danger'; duration?: number }) => HTMLElement`,
      description: 'Show a toast. `toast` is what `useToast()` returns.',
    },
    {
      name: 'toast.dismiss()',
      type: '(toast: HTMLElement) => void',
      description: 'Dismiss one toast, using the element that `show()` returned.',
    },
    {
      name: 'toast.dismissAll()',
      type: '() => void',
      description: 'Dismiss every toast.',
    },
  ],
  events: [
    {
      name: 'hl:open-change',
      detail: '{ open: boolean, toast: HTMLElement }',
      description: 'A toast appeared or went away.',
    },
  ],
  tokens: [
    { name: '--hl-surface', description: 'Toast background.' },
    { name: '--hl-border', description: 'Toast border.' },
    { name: '--hl-success', description: 'Stripe. Each intent has its own.' },
    { name: '--hl-overlay-shadow', description: 'Toast shadow.' },
    { name: '--hl-radius-lg', description: 'Corner radius.' },
    { name: '--hl-z-toast', description: 'Stacking order of the region.' },
  ],
  a11y: [
    "Screen readers announce a toast when they finish what they're saying. One with the `danger` intent interrupts.",
    'Hovering over a toast or focusing its button pauses the countdown.',
    'Some people will miss a toast. For errors they have to act on, use an [Alert](/components/alert) or a message next to the control.',
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the dismiss button of a toast.' },
    { keys: 'Enter / Space', action: 'On the dismiss button, dismiss the toast.' },
  ],
  related: ['alert', 'progress'],
};
