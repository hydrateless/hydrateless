---
description: How to call an enhancer, what it returns, the events it sends, and every option and method.
---

# Enhancer API

Enhancers are functions from `@hydrateless/enhancers` that add behavior to HTML
that's already on the page. They all work the same way. If the
[auto-loader](/guide/getting-started#let-the-page-decide) does everything you
need, you can skip this page.

## Calling an enhancer

```ts
import { enhanceTabs } from '@hydrateless/enhancers/tabs';

const tabs = enhanceTabs(document, { activation: 'automatic' });
```

Both arguments are optional:

1. **Where to look.** An element or the document, which is the default. The
   enhancer finds every match inside it, and the element itself if it matches.
2. **Options.** These win over [attributes](/guide/data-attributes) in the HTML.

Importing from `@hydrateless/enhancers/tabs` or `@hydrateless/enhancers` gives
you the same function. Bundlers drop the ones you don't use either way.

Calling an enhancer again is safe. It skips anything already enhanced. On a
server, it does nothing.

## What an enhancer returns

You get a handle for everything the call enhanced:

| Member            | What it does                                                                           |
| ----------------- | -------------------------------------------------------------------------------------- |
| `api`             | The methods for the first match, or `null` if nothing matched.                         |
| `instances`       | One entry per match, each with its own `root`, `api`, `update()`, and `destroy()`.     |
| `update(options)` | Changes options without closing or resetting anything. Options you leave out stay put. |
| `destroy()`       | Removes every listener and observer. The HTML stays.                                   |

```ts
tabs.api?.setValue('install');
tabs.update({ activation: 'manual' });
tabs.destroy();
```

### Change state quietly

Every `setValue` and `setOpen` takes `{ silent: true }`. The component changes,
but no callback runs and no event fires. That helps when your own state is what
changed it:

```ts
tabs.api?.setValue('install', { silent: true });
```

## Events

Components also send events that bubble, so one listener can cover the whole
page:

| Event            | Sent when                                           | `event.detail`                               |
| ---------------- | --------------------------------------------------- | -------------------------------------------- |
| `hl:change`      | A value changed: a tab, a sort order, a page number | `{ value }`                                  |
| `hl:open-change` | Something opened or closed                          | `{ open }`, plus `toast` for toasts          |
| `hl:select`      | Someone chose a menu item or an option              | `{ value, item }`, or `option` in a combobox |
| `hl:command`     | Someone ran a command in the command palette        | `{ value, item }`                            |

Menu items that turn on and off add `checked` to `hl:select`.

You can cancel `hl:select` and `hl:command` with `preventDefault()`. The item keeps
its old state, and nothing else happens:

```js
document.addEventListener('hl:select', (event) => {
  if (event.detail.value === 'delete' && !confirm('Delete this file?')) {
    event.preventDefault();
  }
});
```

Two cases don't work yet. Canceling a radio item in a menu
[unchecks the whole group](https://github.com/hydrateless/hydrateless/issues/37),
and canceling a link in a dropdown or the command palette
[doesn't stop it](https://github.com/hydrateless/hydrateless/issues/38).

## Enhancers

Every option is optional. Where a description gives a `data-hl-*` attribute, you
can set that option in your HTML instead.

<EnhancerReference />

## Generated reference

The [generated reference](./api/) lists every function and type in the packages,
straight from the source: the enhancers and their helpers, the auto-loader, and
the React and Vue components. Tools can't read Svelte components, so use the
[component pages](/components/) for their props.
