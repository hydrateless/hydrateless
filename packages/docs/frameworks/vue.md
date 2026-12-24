---
description: Use Hydrateless in Vue with v-model, slots, and server rendering.
---

# Vue

`@hydrateless/vue` has a component for everything in Hydrateless. Each one renders
the same HTML as the [component pages](/components/) show, so the server sends a
page that looks right and mostly works before Vue starts.

## Install

<InstallTabs packages="hydrateless @hydrateless/vue" />

It needs Vue 3.5 or later. Import the stylesheet once, where your app starts:

```js
import 'hydrateless/hydrateless.css';
```

You don't need `@hydrateless/auto`. The components bring their own enhancers.

## Your first component

```vue
<script setup>
import { Tabs, TabList, Tab, TabPanel } from '@hydrateless/vue';
</script>

<template>
  <Tabs default-value="monthly">
    <TabList aria-label="Billing">
      <Tab value="monthly">Monthly</Tab>
      <Tab value="yearly">Yearly</Tab>
    </TabList>
    <TabPanel>$9 a month</TabPanel>
    <TabPanel>$90 a year</TabPanel>
  </Tabs>
</template>
```

Every component page has Vue code for its examples. Pick **Vue** once, and the
whole site remembers.

## State

Components keep their own state unless you bind it.

- **To set where it starts**, pass `default-value` or `default-open`.
- **To control it**, use `v-model`, or `v-model:open` for anything that opens.

```vue
<script setup>
import { ref } from 'vue';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@hydrateless/vue';

const emit = defineEmits(['delete']);
const open = ref(false);
</script>

<template>
  <Button intent="danger" @click="open = true">Delete project</Button>

  <Modal v-model:open="open">
    <ModalHeader>Delete this project?</ModalHeader>
    <ModalBody>You can't undo this.</ModalBody>
    <ModalFooter>
      <Button variant="ghost" @click="open = false">Keep it</Button>
      <Button intent="danger" @click="emit('delete')">Delete</Button>
    </ModalFooter>
  </Modal>
</template>
```

`open` also changes when someone closes the dialog with `Esc` or a click outside.

| Component                                                         | Bind it with                      |
| ----------------------------------------------------------------- | --------------------------------- |
| `Tabs`, `Accordion`, `Menu`, `SegmentedControl`, `RadioGroup`     | `v-model`                         |
| `Input`, `Textarea`, `Select`, `Slider`, `Checkbox`, `Switch`     | `v-model`                         |
| `Modal`, `Drawer`, `Popover`, `Dropdown`, `Tooltip`, `Disclosure` | `v-model:open`                    |
| `Combobox`                                                        | `v-model` and `v-model:open`      |
| `Command`                                                         | `v-model:query`                   |
| `Pagination`                                                      | `v-model:page`, and it's required |

Menus also emit `select`, and the command palette emits `command`. A slider gives
you its value as text, so convert it with `Number()` before you do math.

## Open without waiting for Vue

`ModalTrigger`, `DrawerTrigger`, and `PopoverTrigger` render HTML buttons that the
browser handles itself. They work as soon as the HTML arrives, and they need no
state:

```vue
<script setup>
import { Modal, ModalBody, ModalHeader, ModalTrigger } from '@hydrateless/vue';
</script>

<template>
  <ModalTrigger target="terms" class="hl-button">Read the terms</ModalTrigger>
  <Modal id="terms">
    <ModalHeader>Terms</ModalHeader>
    <ModalBody>…</ModalBody>
  </Modal>
</template>
```

## Forms

`Field` connects a label, help text, and an error to the control inside it:

```vue
<script setup>
import { Field, Input } from '@hydrateless/vue';

defineProps({ error: String });
const email = defineModel();
</script>

<template>
  <Field label="Email" description="We'll only use it to send receipts." :error="error" required>
    <Input v-model="email" type="email" name="email" />
  </Field>
</template>
```

Bind form components with `v-model`, and listen with `@update:model-value`.
Native `@input` and `@change` listeners and a plain `value`
[don't work on them yet](https://github.com/hydrateless/hydrateless/issues/48).

[Forms](/guide/forms) covers validation and using your own controls.

## Toasts

Call `useToast()` in any component. There's no plugin to install:

```vue
<script setup>
import { Button, useToast } from '@hydrateless/vue';

const toast = useToast();
</script>

<template>
  <Button @click="toast.show('Saved', { intent: 'success' })">Save</Button>
</template>
```

It adds a region to the page the first time. To choose where toasts appear or how
long they stay, render one `<ToastRegion>` yourself. See
[Toast](/components/toast).

## Classes, attributes, and refs

Classes and attributes go on the outer element, with a few exceptions that suit
forms and menus:

- `Checkbox`, `Switch`, and `Radio` put `class` on the label and everything else
  on the input.
- `Select` puts everything on the `<select>`, not on the wrapper around it.
- `DropdownItem` and `MenuItem` put everything on the button or link, not on the
  list item.

A template ref gives you the component. Its element is `ref.value.$el`.

## Use an enhancer directly

Some enhancers have no props of their own, such as sorting a table. Attach one to
your own markup with `useEnhancer`:

```vue
<script setup>
import { useTemplateRef } from 'vue';
import { Table, useEnhancer } from '@hydrateless/vue';
import { enhanceTable } from '@hydrateless/enhancers/table';

defineProps({ rows: Array });

const host = useTemplateRef('host');
const table = useEnhancer(host, enhanceTable, {
  onValueChange: (sort) => console.log(sort),
});
// table.value?.setValue({ column: 'score', direction: 'descending' });
</script>

<template>
  <div ref="host">
    <Table data-hl-table>
      <thead>
        <tr>
          <th data-hl-sort="name">Name</th>
          <th data-hl-sort="score">Score</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <td>{{ row.name }}</td>
          <td>{{ row.score }}</td>
        </tr>
      </tbody>
    </Table>
  </div>
</template>
```

It takes a template ref, the enhancer, its options, and what to watch. If an
option changes, pass the options as a function and list what it depends on:

```js
useEnhancer(
  host,
  enhanceTabs,
  () => ({ activation: props.activation }),
  () => props.activation,
);
```

Install `@hydrateless/enhancers` if you import from it. See [Write your own enhancer](/guide/composing#write-your-own-enhancer) to make one.
