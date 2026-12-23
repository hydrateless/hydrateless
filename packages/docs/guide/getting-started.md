---
description: Install Hydrateless, add the stylesheet, and put your first component on a page.
---

# Getting Started

Hydrateless is a stylesheet for HTML you already know how to write. Most of its
components need nothing else. The rest work without JavaScript and get better
with a small script, called an enhancer.

You can use it in plain HTML, in templates from any server, or through
components for [React](/frameworks/react), [Vue](/frameworks/vue), and
[Svelte](/frameworks/svelte).

## Install

<InstallTabs packages="hydrateless @hydrateless/auto" />

`hydrateless` is the CSS. `@hydrateless/auto` loads enhancers when a page needs
them, and you can leave it out until then. If you don't have a build step, use
the [CDN files](/guide/cdn) instead.

## Add the styles

Import the whole stylesheet, which is about 10 kB compressed:

```css
@import 'hydrateless';
```

Or import only what you use. The first three files are the base that every
component needs:

```css
@import 'hydrateless/reset.css';
@import 'hydrateless/tokens.css';
@import 'hydrateless/theme.css';
@import 'hydrateless/button.css';
@import 'hydrateless/modal.css';
```

## Add a component

Classes that start with `hl-` add the styles. Attributes that start with
`data-hl-` set options, such as the color of a button.

This dialog opens and closes with plain HTML. Turn the JavaScript switch off and
try it again:

<Example component="modal" id="default" />

Copy it into your page, or pick something else from the
[components](/components/).

## Add the enhancers

HTML can't do everything. It has no way to move through tabs with the arrow
keys, filter a list as you type, or show a toast. Enhancers add those parts.

### Let the page decide

Import the auto-loader once:

```js
import '@hydrateless/auto';
```

It looks for attributes such as `data-hl-tabs`, loads the enhancers for the
components it finds, and keeps watching for new ones. The loader is about 1.5 kB
compressed, and each enhancer is between 1 and 5 kB.

### Or call them yourself

Import an enhancer from `@hydrateless/enhancers` when you want its methods or
callbacks:

```js
import { enhanceModal } from '@hydrateless/enhancers/modal';

const modal = enhanceModal(document, {
  onOpenChange: (open) => console.log(open),
});

modal.api?.setOpen(true);
```

Every enhancer works the same way. The [Enhancer API](/reference) covers what
they accept and return.

## Next steps

- Make it look like your site with [theming](/guide/theming) or the
  [theme studio](/playground/theme).
- Check the [browser support](/guide/browser-support).
- Read about [accessibility](/guide/accessibility), including what you still
  need to do yourself.
