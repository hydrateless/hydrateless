---
description: The browsers Hydrateless supports, the platform features it uses, and what happens without them.
---

# Browser Support

Hydrateless supports the current and previous major versions of Chrome, Edge,
Firefox, and Safari, on desktop and iOS. It leans on newer browser features
instead of recreating them in JavaScript, so older browsers get less.

## What it uses

These features have to be there:

| Feature        | Used for                                             | Without it                        |
| -------------- | ---------------------------------------------------- | --------------------------------- |
| `@layer`       | Every style                                          | No styles apply                   |
| `light-dark()` | Most colors                                          | Those colors are missing          |
| `:has()`       | Checked and selected states, CSS-only tabs           | Selection isn't visible           |
| `<dialog>`     | Modal, drawer, command palette                       | They don't open                   |
| Popover API    | Popover, dropdown, menu submenus, enhanced tooltips  | They show inline and don't close  |
| `:dir()`       | Drawer, switch, and disclosure in right-to-left text | A few details point the wrong way |

These are extras. Without them, the component still works:

| Feature                | Used for                                  | Without it                                           |
| ---------------------- | ----------------------------------------- | ---------------------------------------------------- |
| Invoker Commands       | Opening a dialog from HTML with `command` | Open it with [a line of JavaScript](#dialog-buttons) |
| CSS anchor positioning | Placing menus, popovers, and tips         | The enhancer measures and places them                |
| `closedby`             | Closing a dialog with a click outside     | The enhancer does it                                 |
| `@starting-style`      | Fading overlays in                        | They appear at once                                  |
| `field-sizing`         | Text areas that grow                      | They keep their height and resize handle             |

The CSS files are compiled for the last two versions of each browser. Layers,
`light-dark()`, and logical properties ship as written, because a polyfill would
change how they work.

## Dialog buttons

`command` and `commandfor` let a button open a dialog without a script. If you
support a browser that lacks them, open the dialog yourself:

```js
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', ({ target }) => {
    const button = target.closest('[commandfor]');
    const dialog = document.getElementById(button?.getAttribute('commandfor'));
    if (button?.getAttribute('command') === 'show-modal') dialog?.showModal();
    if (button?.getAttribute('command') === 'close') dialog?.close();
  });
}
```

## Without JavaScript

Every component renders without JavaScript, and most keep working. These are the
ones an enhancer improves:

<BaselineTable />

Everything that isn't listed has no enhancer, so it works the same either way.

## How it's tested

The tests load every component twice in Chromium, Firefox, and WebKit: once with
JavaScript off, and once with it on. Each page is also checked with
[axe](https://github.com/dequelabs/axe-core). A test that needs a feature one
browser lacks is skipped there, with the reason written down.
