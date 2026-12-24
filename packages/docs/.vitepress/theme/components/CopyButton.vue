<script setup lang="ts">
import { useClipboard } from '../lib/clipboard';
import Icon from './Icon.vue';

const props = withDefaults(
  defineProps<{
    /** Text to copy. */
    text: string;
    /** Accessible name, e.g. "Copy code". */
    label: string;
    /** What was copied, for the status message, e.g. "Code". */
    noun?: string;
  }>(),
  { noun: 'Code' },
);

const { status, copy, ready } = useClipboard(() => props.text);
</script>

<template>
  <button class="docs-copy" type="button" :aria-label="label" :disabled="!ready" @click="copy">
    <Icon :name="status === 'copied' ? 'check' : 'copy'" />
    {{ status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy' }}
  </button>
  <span class="docs-sr-only" role="status">{{
    status === 'copied'
      ? `${noun} copied.`
      : status === 'failed'
        ? 'Clipboard unavailable. Select the text and copy it manually.'
        : ''
  }}</span>
</template>
