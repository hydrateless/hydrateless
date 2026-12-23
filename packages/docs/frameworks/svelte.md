---
description: Use Hydrateless in Svelte 5 with bindings, snippets, and server rendering.
---

# Svelte

`@hydrateless/svelte` has a component for everything in Hydrateless. Each one
renders the same HTML as the [component pages](/components/) show, so the server
sends a page that looks right and mostly works before Svelte starts.

## Install

<InstallTabs packages="hydrateless @hydrateless/svelte" />

It needs Svelte 5.29 or later. Import the stylesheet once, where your app starts:

```js
import 'hydrateless/hydrateless.css';
```

You don't need `@hydrateless/auto`. The components bring their own enhancers.

## Your first component

```svelte
<script>
  import { Tabs, TabList, Tab, TabPanel } from '@hydrateless/svelte';
</script>

<Tabs defaultValue="monthly">
  <TabList aria-label="Billing">
    <Tab value="monthly">Monthly</Tab>
    <Tab value="yearly">Yearly</Tab>
  </TabList>
  <TabPanel>$9 a month</TabPanel>
  <TabPanel>$90 a year</TabPanel>
</Tabs>
```

Every component page has Svelte code for its examples. Pick **Svelte** once, and
the whole site remembers.

## State

Components keep their own state unless you bind it.

- **To set where it starts**, pass `defaultValue` or `defaultOpen`.
- **To control it**, use `bind:value`, or `bind:open` for anything that opens.

```svelte
<script>
  import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@hydrateless/svelte';

  let { onDelete } = $props();
  let open = $state(false);
</script>

<Button intent="danger" onclick={() => (open = true)}>Delete project</Button>

<Modal bind:open>
  <ModalHeader>Delete this project?</ModalHeader>
  <ModalBody>You can't undo this.</ModalBody>
  <ModalFooter>
    <Button variant="ghost" onclick={() => (open = false)}>Keep it</Button>
    <Button intent="danger" onclick={onDelete}>Delete</Button>
  </ModalFooter>
</Modal>
```

`open` also changes when someone closes the dialog with `Esc` or a click outside.

| Component                                                         | Bind it with                               |
| ----------------------------------------------------------------- | ------------------------------------------ |
| `Tabs`, `Accordion`, `Menu`, `SegmentedControl`, `RadioGroup`     | `bind:value`                               |
| `Input`, `Textarea`, `Select`, `Slider`                           | `bind:value`                               |
| `Checkbox`, `Switch`                                              | `bind:checked`                             |
| `Modal`, `Drawer`, `Popover`, `Dropdown`, `Tooltip`, `Disclosure` | `bind:open`                                |
| `Combobox`                                                        | `bind:value` and `bind:open`               |
| `Command`                                                         | `bind:query`                               |
| `Pagination`                                                      | `page` with `onPageChange`, and no binding |

If you'd rather react to a change than bind to it, use the callback that matches:
`onValueChange`, `onOpenChange`, or `onQueryChange`.

## Open without waiting for Svelte

`ModalTrigger`, `DrawerTrigger`, and `PopoverTrigger` render HTML buttons that the
browser handles itself. They work as soon as the HTML arrives, and they need no
state:

```svelte
<script>
  import { Modal, ModalBody, ModalHeader, ModalTrigger } from '@hydrateless/svelte';
</script>

<ModalTrigger target="terms" class="hl-button">Read the terms</ModalTrigger>
<Modal id="terms">
  <ModalHeader>Terms</ModalHeader>
  <ModalBody>…</ModalBody>
</Modal>
```

## Tooltips

`Tooltip` hands its trigger two attributes that connect it to the tip. Spread them
on the trigger, so the connection is there in the HTML from the server:

```svelte
<script>
  import { Button, Tooltip } from '@hydrateless/svelte';
</script>

<Tooltip content="The link works for anyone.">
  {#snippet children(trigger)}
    <Button {...trigger}>Copy link</Button>
  {/snippet}
</Tooltip>
```

## Forms

`Field` connects a label, help text, and an error to the control inside it:

```svelte
<script>
  import { Field, Input } from '@hydrateless/svelte';

  let { email = $bindable(''), error } = $props();
</script>

<Field label="Email" description="We'll only use it to send receipts." {error} required>
  <Input bind:value={email} type="email" name="email" />
</Field>
```

[Forms](/guide/forms) covers validation and using your own controls.

## Toasts

Call `useToast()` in any component. There's nothing to set up:

```svelte
<script>
  import { Button, useToast } from '@hydrateless/svelte';

  const toast = useToast();
</script>

<Button onclick={() => toast.show('Saved', { intent: 'success' })}>Save</Button>
```

It adds a region to the page the first time. To choose where toasts appear or how
long they stay, render one `<ToastRegion>` yourself. See
[Toast](/components/toast).

## Classes and attributes

Classes and attributes go on the outer element, with a few exceptions that suit
forms and menus:

- `Checkbox`, `Switch`, and `Radio` put `class` on the label and everything else
  on the input.
- `Select` puts everything on the `<select>`, not on the wrapper around it.
- `DropdownItem` and `MenuItem` put everything on the button or link, not on the
  list item.

## Use an enhancer directly

Some enhancers have no props of their own, such as sorting a table. Attach one to
your own markup with `useEnhancer`:

```svelte
<script>
  import { Table, useEnhancer } from '@hydrateless/svelte';
  import { enhanceTable } from '@hydrateless/enhancers/table';

  let { rows } = $props();

  const table = useEnhancer(enhanceTable, () => ({
    onValueChange: (sort) => console.log(sort),
  }));
  // table.api?.setValue({ column: 'score', direction: 'descending' });
</script>

<div {@attach table.attach}>
  <Table data-hl-table>
    <thead>
      <tr>
        <th data-hl-sort="name">Name</th>
        <th data-hl-sort="score">Score</th>
      </tr>
    </thead>
    <tbody>
      {#each rows as row (row.name)}
        <tr>
          <td>{row.name}</td>
          <td>{row.score}</td>
        </tr>
      {/each}
    </tbody>
  </Table>
</div>
```

It takes the enhancer and a function that returns its options. When state you read
in that function changes, the options update in place.

Install `@hydrateless/enhancers` if you import from it. See [Write your own enhancer](/guide/composing#write-your-own-enhancer) to make one.
