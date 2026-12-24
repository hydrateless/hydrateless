import type { ComponentDoc } from '../types';
import { snippets } from './_util';

export const field: ComponentDoc = {
  slug: 'field',
  name: 'Field',
  category: 'Forms',
  importName: 'Field',
  summary: 'A label, help text, and error message for one control.',
  description:
    'The label, help text, and error message around one form control. The framework components connect them for you, so any Hydrateless input inside a `Field` gets the right `id` and ARIA attributes.',
  cssFile: 'field.css',
  demos: [
    {
      id: 'default',
      title: 'With help text',
      layout: 'column',
      render: () =>
        `<div class="hl-field">
  <label class="hl-label" for="email" data-hl-required>Email</label>
  <input class="hl-input" id="email" type="email" required aria-describedby="email-help" placeholder="you@example.com" />
  <p class="hl-help" id="email-help">We'll only use it to send receipts.</p>
</div>`,
      code: snippets({
        use: ['Field', 'Input'],
        markup: () =>
          `<Field label="Email" description="We'll only use it to send receipts." required>
  <Input type="email" placeholder="you@example.com" />
</Field>`,
      }),
    },
    {
      id: 'invalid',
      title: 'With an error',
      description:
        'In HTML, mark the field and the control, then point `aria-describedby` at the message. In the components, passing `error` does all three.',
      layout: 'column',
      render: () =>
        `<div class="hl-field" data-hl-invalid>
  <label class="hl-label" for="work-email" data-hl-required>Email</label>
  <input class="hl-input" id="work-email" type="email" required aria-invalid="true" aria-describedby="work-email-error" value="ada@example" />
  <p class="hl-error" id="work-email-error">Add the end of the address, such as .com or .org.</p>
</div>`,
      code: snippets({
        use: ['Field', 'Input'],
        model: { prop: 'value', as: 'email', initial: `'ada@example'` },
        markup: () =>
          `<Field label="Email" error="Add the end of the address, such as .com or .org." required>
  <Input $model type="email" />
</Field>`,
      }),
    },
    {
      id: 'parts',
      title: 'From parts',
      description:
        'When you need more than text, compose the pieces yourself. They pick up the same wiring from the `Field` around them.',
      layout: 'column',
      render: () =>
        `<div class="hl-field">
  <label class="hl-label" for="handle">Username</label>
  <input class="hl-input" id="handle" aria-describedby="handle-help" />
  <p class="hl-help" id="handle-help">See the <a href="/guide/forms">naming rules</a>.</p>
</div>`,
      code: snippets({
        use: ['Field', 'FieldHelp', 'FieldLabel', 'Input'],
        markup: () =>
          `<Field>
  <FieldLabel>Username</FieldLabel>
  <Input />
  <FieldHelp>
    See the <a href="/guide/forms">naming rules</a>.
  </FieldHelp>
</Field>`,
      }),
    },
    {
      id: 'custom-control',
      title: 'Custom controls',
      description:
        '`useField()` hands the wiring to any control of your own. It returns `{ id, describedBy, invalid, required }`, or `null` outside a `Field`.',
      layout: 'column',
      render: () =>
        `<div class="hl-field">
  <label class="hl-label" for="accent">Accent color</label>
  <input id="accent" type="color" value="#7f4691" aria-describedby="accent-help" />
  <p class="hl-help" id="accent-help">Used for links and buttons.</p>
</div>`,
      code: {
        react: () =>
          `import { Field, useField } from '@hydrateless/react';

function ColorInput() {
  const field = useField();
  return (
    <input
      type="color"
      id={field?.id}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      required={field?.required}
    />
  );
}

export default function Example() {
  return (
    <Field label="Accent color" description="Used for links and buttons.">
      <ColorInput />
    </Field>
  );
}`,
        vue: () =>
          `<!-- ColorInput.vue, for use inside <Field> -->
<script setup>
import { useField } from '@hydrateless/vue';

const field = useField();
</script>

<template>
  <input
    type="color"
    :id="field?.id"
    :aria-describedby="field?.describedBy"
    :aria-invalid="field?.invalid || undefined"
    :required="field?.required"
  />
</template>`,
        svelte: () =>
          `<!-- ColorInput.svelte, for use inside <Field> -->
<script>
  import { useField } from '@hydrateless/svelte';

  const field = useField();
</script>

<input
  type="color"
  id={field?.id}
  aria-describedby={field?.describedBy}
  aria-invalid={field?.invalid || undefined}
  required={field?.required}
/>`,
      },
    },
    {
      id: 'fieldset',
      title: 'Groups of controls',
      description:
        'For a set of radios or checkboxes, use a fieldset. Its legend names the whole group.',
      layout: 'column',
      render: () =>
        `<fieldset class="hl-fieldset">
  <legend class="hl-legend">Shipping</legend>
  <div class="hl-radio-group" role="radiogroup" aria-label="Shipping">
    <label class="hl-radio"><input type="radio" name="shipping" value="standard" checked /><span>Standard</span></label>
    <label class="hl-radio"><input type="radio" name="shipping" value="express" /><span>Express</span></label>
  </div>
</fieldset>`,
      code: snippets({
        use: ['Fieldset', 'Radio', 'RadioGroup'],
        model: { prop: 'value', as: 'shipping', initial: `'standard'` },
        markup: () =>
          `<Fieldset legend="Shipping">
  <RadioGroup $model aria-label="Shipping">
    <Radio value="standard">Standard</Radio>
    <Radio value="express">Express</Radio>
  </RadioGroup>
</Fieldset>`,
        tweak: {
          vue: (markup) =>
            markup.replace(' legend="Shipping">', '>\n  <template #legend>Shipping</template>'),
          svelte: (markup) =>
            markup.replace(' legend="Shipping">', '>\n  {#snippet legend()}Shipping{/snippet}'),
        },
      }),
    },
  ],
  props: [
    {
      name: 'label',
      type: 'string',
      description: 'The label text. In React, it can be any node.',
    },
    {
      name: 'description',
      type: 'string',
      description: 'Help text below the control. In React, it can be any node.',
    },
    {
      name: 'error',
      type: 'string',
      description:
        "The error message. While it's set, the field is invalid. In React, it can be any node.",
    },
    {
      name: 'required',
      type: 'boolean',
      default: 'false',
      description: 'Mark the label and require the control.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      default: 'false',
      description: 'Show the error styling without a message, or with a `FieldError` of your own.',
    },
    {
      name: 'id',
      type: 'string',
      default: 'Generated',
      description: 'The `id` for the control, not for the wrapper.',
    },
    {
      name: 'Fieldset.legend',
      type: 'ReactNode',
      only: ['react'],
      description: "The name of the group. In Vue it's a slot, and in Svelte it's a snippet.",
    },
  ],
  tokens: [
    { name: '--hl-fg', description: 'Label text.' },
    { name: '--hl-fg-muted', description: 'Help text.' },
    { name: '--hl-danger-subtle-fg', description: 'Error text and the required marker.' },
    { name: '--hl-space-1-5', description: 'Gap between the label, control, and message.' },
  ],
  a11y: [
    'Clicking the label focuses the control. Screen readers read the help and error text along with it.',
    'The wiring reaches `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `Slider`, and `ComboboxInput`. Use a `Fieldset` for `RadioGroup` and `SegmentedControl`.',
    'Say how to fix the problem in the error message, not just that there is one.',
  ],
  related: ['input', 'textarea', 'select', 'checkbox'],
};
