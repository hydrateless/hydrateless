---
description: Render components on the server so they look right and work before any JavaScript loads.
---

# Server-Side Rendering

Hydrateless components are HTML, so a page from the server is complete when it
arrives. Dialogs open, sections expand, and forms submit before any JavaScript
loads. Enhancers add to that HTML and never replace it, so nothing jumps.

## Send the right state

Write the starting state into the HTML. The browser shows it at once, and the
enhancer picks up from there:

| Component | Write                                                               |
| --------- | ------------------------------------------------------------------- |
| Tabs      | `aria-selected="true"` on one tab, and `hidden` on the other panels |
| Accordion | `open` on the sections that start open                              |
| Dropdown  | `popover` on the menu, and `popovertarget` on the button            |
| Menu item | `aria-checked` on items that turn on and off                        |
| Table     | `aria-sort` on the column the rows are sorted by                    |

The [React](/frameworks/react), [Vue](/frameworks/vue), and
[Svelte](/frameworks/svelte) components do this from their props.

There's one gap for now. Until the enhancer runs, the stylesheet shows only the
first tab's panel, so a page that starts on another tab
[shows no panel at first](https://github.com/hydrateless/hydrateless/issues/45). Start on the first tab, or build the tabs
[from radio buttons](/components/tabs#demo-css-only).

## Start the enhancers

On the client, import the auto-loader once:

```js
import '@hydrateless/auto';
```

It waits for the HTML, enhances the components it finds, and handles any that
arrive later, including streamed content and pages loaded by a client-side router.

## Run on the server safely

You can import and call enhancers in code that also runs on the server. Without a
document, they do nothing and return an empty handle:

```js
import { enhanceTabs } from '@hydrateless/enhancers/tabs';

const tabs = enhanceTabs();
tabs.api; // null on the server
```

## Enhance one part of a page

Pass an element to work on only that part. When you remove it, call `destroy()`:

```js
const island = document.querySelector('#product-tabs');
const tabs = enhanceTabs(island);

tabs.destroy();
```

Calling an enhancer twice on the same element is safe. The second call skips
anything that's already enhanced.

If the auto-loader is running, it has already enhanced the whole page. To decide
for yourself, [turn off its automatic
start](/guide/data-attributes#turn-off-the-automatic-start).
