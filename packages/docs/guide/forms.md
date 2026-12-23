---
description: Build a form with native controls, show errors people can act on, and submit it like any other.
---

# Forms

Form controls in Hydrateless are native inputs with a class. They submit with the
form, work with autofill, and validate the way the browser does. None of them
need JavaScript to submit.

## Build a field

A field is a label, a control, and some help text:

<Example component="field" id="default" />

In HTML, you connect the parts yourself:

- `for` on the label matches the `id` of the control.
- `aria-describedby` on the control lists the `id` of the help text or error.

The `Field` component does that for you in React, Vue, and Svelte. It works with
`Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `Slider`, and
`ComboboxInput`.

### Groups

Radio buttons and segmented controls are a group, so they need a `<fieldset>` and
a `<legend>` instead of a label:

<Example component="field" id="fieldset" />

## Show an error

Mark the field, mark the control, and point to the message:

<Example component="field" id="invalid" />

`aria-invalid` is what screen readers announce, and it also turns the border red.
`data-hl-invalid` on the field colors the label. In the framework components,
passing `error` does all of it.

Say what to do next. "Enter an email address, such as `ada@example.com`" helps more
than "Invalid email."

## Validate

Use native attributes such as `required`, `type="email"`, `minlength`, and
`pattern`. By default, the browser checks them on submit and shows its own
message.

To show the messages in your design, turn off the browser's with `novalidate`,
and ask each control what's wrong:

```html
<form novalidate>
  <div class="hl-field">
    <label class="hl-label" for="email" data-hl-required>Email</label>
    <input
      class="hl-input"
      id="email"
      name="email"
      type="email"
      required
      aria-describedby="email-error"
    />
    <p class="hl-error" id="email-error"></p>
  </div>
  <button class="hl-button" data-hl-intent="primary">Sign up</button>
</form>
```

```js
const form = document.querySelector('form');

function check(control) {
  const field = control.closest('.hl-field');
  if (!field) return;
  const valid = control.checkValidity();
  field.toggleAttribute('data-hl-invalid', !valid);
  control.setAttribute('aria-invalid', String(!valid));
  field.querySelector('.hl-error').textContent = control.validationMessage;
}

form.addEventListener('submit', (event) => {
  for (const control of form.elements) check(control);
  if (!form.checkValidity()) {
    event.preventDefault();
    form.querySelector(':invalid').focus();
  }
});

// Clear an error as soon as it's fixed.
form.addEventListener('input', ({ target }) => {
  if (target.getAttribute('aria-invalid') === 'true') check(target);
});
```

Hydrateless doesn't style `:invalid` on its own, because that would turn a
required field red before anyone types in it.

Check the data on your server as well. Anyone can send a form without your page.

## What gets submitted

| Control                         | Submits                                                                    |
| ------------------------------- | -------------------------------------------------------------------------- |
| Input, textarea, select, slider | Its value                                                                  |
| Checkbox, switch                | Its `value`, or `on`, when it's checked. Nothing when it isn't.            |
| Radio group, segmented control  | The `value` of the selected radio                                          |
| Combobox                        | The text in the input. Selecting an option puts its `data-hl-value` there. |

Each control needs a `name`. A segmented control made of buttons isn't a form
control, so it submits nothing.

## Use your own control

To put a date picker or another control inside a `Field`, read the field's
attributes with `useField()`. Outside a field, it returns `null`:

::: code-group

```tsx [React]
import type { ComponentProps } from 'react';
import { useField } from '@hydrateless/react';

export function ColorInput(props: ComponentProps<'input'>) {
  const field = useField();
  return (
    <input
      type="color"
      id={field?.id}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      required={field?.required}
      {...props}
    />
  );
}
```

```vue [Vue]
<script setup>
import { useField } from '@hydrateless/vue';

const field = useField();
const color = defineModel();
</script>

<template>
  <input
    v-model="color"
    type="color"
    :id="field?.id"
    :aria-describedby="field?.describedBy"
    :aria-invalid="field?.invalid || undefined"
    :required="field?.required"
  />
</template>
```

```svelte [Svelte]
<script>
  import { useField } from '@hydrateless/svelte';

  let { value = $bindable() } = $props();
  const field = useField();
</script>

<input
  bind:value
  type="color"
  id={field?.id}
  aria-describedby={field?.describedBy}
  aria-invalid={field?.invalid || undefined}
  required={field?.required}
/>
```

:::
