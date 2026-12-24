---
description: Set enhancer options in your HTML, with no JavaScript of your own.
---

# Data Attributes

You can set an enhancer's options in your HTML. That's handy for templates from a
server or a CMS, and for the [CDN script](/guide/cdn), which takes no options.

```html
<div
  class="hl-accordion"
  data-hl-accordion
  data-hl-allow-multiple
  data-hl-default-value="shipping returns"
>
  <details data-hl-value="shipping">…</details>
  <details data-hl-value="returns">…</details>
</div>
```

## Names

Take the option's name, write it with hyphens, and add `data-hl-` in front.
`allowMultiple` becomes `data-hl-allow-multiple`. Put the attribute on the
element the enhancer attaches to, which is the one with `data-hl-accordion`,
`data-hl-tabs`, and so on.

Every option has an attribute except functions. The
[Enhancer API](/reference#enhancers) lists them all.

## Values

| Type          | Write it as                                                       |
| ------------- | ----------------------------------------------------------------- |
| True or false | `data-hl-allow-multiple` for true, or `="false"` to turn it off   |
| Number        | `data-hl-duration="8000"`                                         |
| Text          | `data-hl-hotkey="k"`                                              |
| List          | `data-hl-default-value="shipping returns"`, with spaces or commas |
| Table sort    | `data-hl-default-value="price:descending"`                        |

A value that doesn't make sense is ignored, and the default applies.

If an option is set in more than one place, the object you pass to the enhancer
wins, then the attribute, then the default.

## Attributes for styles

Some attributes are for the stylesheet. They work without any JavaScript:

| Attribute         | Values                                                       | Where                                      |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------ |
| `data-hl-intent`  | `neutral`, `primary`, `success`, `warning`, `danger`, `info` | Button, badge, alert, progress, and more   |
| `data-hl-variant` | `solid`, `soft`, `outline`, `ghost`, `link`                  | Button, and the first three on badge       |
| `data-hl-size`    | `sm`, `md`, `lg`, plus `xs` and `xl` on some                 | Controls, avatar, spinner, table, and more |
| `data-hl-side`    | `start`, `end`                                               | Drawer                                     |
| `data-hl-theme`   | `light`, `dark`                                              | Any element                                |

Each [component page](/components/) lists the values that component takes.

## Content that changes

Enhancers look at the page as it is now, not as it was when they started. Add a
row to a sorted table, a tab, or a menu item, and it works right away.

Changing an option's attribute later has no effect, though. To change an option,
call [`update()`](/reference#what-an-enhancer-returns) on the enhancer.

## Turn off the automatic start

`@hydrateless/auto` starts as soon as the page is ready. To start it yourself, put
`data-hl-manual` on `<html>`:

```html
<html lang="en" data-hl-manual></html>
```

```js
import { auto } from '@hydrateless/auto';

const stop = await auto(document.querySelector('main'), {
  onError: (error, component) => report(error, { component }),
});
```

It enhances what's inside the element you pass, not the element itself. Without
an element, it covers the whole page. Call `stop()` to undo everything.
