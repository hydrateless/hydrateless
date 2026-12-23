---
description: Use Hydrateless in React with typed components, controlled state, and server component support.
---

# React

`@hydrateless/react` has a component for everything in Hydrateless. Each one
renders the same HTML as the [component pages](/components/) show, so the server
sends a page that looks right and mostly works before React starts.

## Install

<InstallTabs packages="hydrateless @hydrateless/react" />

It needs React 18 or later. Import the stylesheet once, where your app starts:

```js
import 'hydrateless/hydrateless.css';
```

You don't need `@hydrateless/auto`. The components bring their own enhancers.

## Your first component

```tsx
import { Tabs, TabList, Tab, TabPanel } from '@hydrateless/react';

export function Billing() {
  return (
    <Tabs defaultValue="monthly">
      <TabList aria-label="Billing">
        <Tab value="monthly">Monthly</Tab>
        <Tab value="yearly">Yearly</Tab>
      </TabList>
      <TabPanel>$9 a month</TabPanel>
      <TabPanel>$90 a year</TabPanel>
    </Tabs>
  );
}
```

Every component page has React code for its examples. Pick **React** once, and
the whole site remembers.

## State

Components keep their own state unless you take over, the same as a React input.

- **To set where it starts**, pass `defaultValue` or `defaultOpen`.
- **To control it**, pass `value` with `onValueChange`, or `open` with
  `onOpenChange`.

```tsx
import { useState } from 'react';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@hydrateless/react';

export function DeleteProject({ onDelete }: { onDelete: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button intent="danger" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <Modal open={open} onOpenChange={setOpen}>
        <ModalHeader>Delete this project?</ModalHeader>
        <ModalBody>You can't undo this.</ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Keep it
          </Button>
          <Button intent="danger" onClick={onDelete}>
            Delete
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}
```

`onOpenChange` runs when someone closes the dialog with `Esc` or a click outside,
too. If you ignore the change, the dialog stays the way your state says.

| Component                                                         | State you can control                         |
| ----------------------------------------------------------------- | --------------------------------------------- |
| `Tabs`, `Accordion`, `Menu`, `SegmentedControl`, `RadioGroup`     | `value`, `onValueChange`                      |
| `Modal`, `Drawer`, `Popover`, `Dropdown`, `Tooltip`, `Disclosure` | `open`, `onOpenChange`                        |
| `Combobox`                                                        | Both of the above                             |
| `Command`                                                         | `query`, `onQueryChange`                      |
| `Pagination`                                                      | `page`, `onPageChange`, and always controlled |
| `Input`, `Textarea`, `Select`, `Slider`                           | The native `value` and `onChange`             |
| `Checkbox`, `Switch`                                              | The native `checked` and `onChange`           |

## Open without waiting for React

`ModalTrigger`, `DrawerTrigger`, and `PopoverTrigger` render HTML buttons that the
browser handles itself. They work as soon as the HTML arrives, and they need no
state:

```tsx
import { Modal, ModalBody, ModalHeader, ModalTrigger } from '@hydrateless/react';

export function Terms() {
  return (
    <>
      <ModalTrigger target="terms" className="hl-button">
        Read the terms
      </ModalTrigger>
      <Modal id="terms">
        <ModalHeader>Terms</ModalHeader>
        <ModalBody>…</ModalBody>
      </Modal>
    </>
  );
}
```

## Forms

`Field` connects a label, help text, and an error to the control inside it:

```tsx
import { Field, Input } from '@hydrateless/react';

export function EmailField({ error }: { error?: string }) {
  return (
    <Field label="Email" description="We'll only use it to send receipts." error={error} required>
      <Input type="email" name="email" />
    </Field>
  );
}
```

[Forms](/guide/forms) covers validation and using your own controls.

## Toasts

Call `useToast()` in any component. There's no provider to set up:

```tsx
import { Button, useToast } from '@hydrateless/react';

export function SaveButton() {
  const toast = useToast();
  return <Button onClick={() => toast.show('Saved', { intent: 'success' })}>Save</Button>;
}
```

It adds a region to the page the first time. To choose where toasts appear or how
long they stay, render one `<ToastRegion>` yourself. See
[Toast](/components/toast).

## Server components

In frameworks such as Next.js, components that only render HTML stay on the
server and add nothing to your JavaScript. Import from `@hydrateless/react` as
usual, and your bundler sorts them out:

- **Server:** `Alert`, `Badge`, `Breadcrumb`, `Button`, `Card`, `Kbd`, `Progress`,
  `Separator`, `Skeleton`, `SkipLink`, `Spinner`, `Table`, and the trigger,
  header, body, and footer parts of overlays.
- **Client:** everything else. These are marked with `'use client'`, so you can
  still render them from a server component.

To make sure a file never pulls in client code, import from
`@hydrateless/react/server`.

## Refs, classes, and other props

Every component takes `className`, `ref`, and any attribute its element accepts.
They go on the outer element, with a few exceptions that suit forms and menus:

- `Checkbox`, `Switch`, and `Radio` put `className` on the label and everything
  else on the input.
- `Select` puts everything on the `<select>`, not on the wrapper around it.
- `DropdownItem` and `MenuItem` put everything on the button or link, not on the
  list item.

## Use an enhancer directly

Some enhancers have no props of their own, such as sorting a table. Attach one to
your own markup with `useEnhancer`:

```tsx
import { useRef } from 'react';
import { Table, useEnhancer } from '@hydrateless/react';
import { enhanceTable } from '@hydrateless/enhancers/table';

export function Scores({ rows }: { rows: { name: string; score: number }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const table = useEnhancer(ref, enhanceTable, {
    onValueChange: (sort) => console.log(sort),
  });
  // table.current?.setValue({ column: 'score', direction: 'descending' });

  return (
    <div ref={ref}>
      <Table data-hl-table>
        <thead>
          <tr>
            <th data-hl-sort="name">Name</th>
            <th data-hl-sort="score">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.score}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
```

It takes a ref, the enhancer, its options, and a list of dependencies. Callbacks
always see the latest render. For any other option that changes, add it to the
dependencies.

Install `@hydrateless/enhancers` if you import from it. See [Write your own enhancer](/guide/composing#write-your-own-enhancer) to make one.
