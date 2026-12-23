---
description: Restyle a component, use one without its styles, or build your own on the same foundation.
---

# Composing and Extending

Start with the smallest change that does the job. Set a
[variable](/guide/theming) first, then write a rule, and build something new only
when neither is enough.

## Restyle a component

Every part of a component has a class, and your CSS always wins. You don't need
to match the library's selectors:

```css
.hl-card {
  border: 0;
  box-shadow: var(--hl-shadow-md);
}

.hl-card-title {
  font-family: Georgia, serif;
}
```

To change one instance, set a variable on it:

```html
<button class="hl-button" data-hl-intent="primary" style="--hl-primary: #be185d">Donate</button>
```

## Add a variant

Pick a new value for an attribute the component already has:

```css
.hl-button[data-hl-variant='glass'] {
  border: 1px solid var(--hl-border);
  background: color-mix(in oklab, var(--hl-surface) 60%, transparent);
  backdrop-filter: blur(8px);
}
```

```html
<button class="hl-button" data-hl-variant="glass">Glass</button>
```

In TypeScript, the framework components accept only their own variants. Pass
yours as the attribute instead: `<Button data-hl-variant="glass">`.

## Combine components

Components style only their own classes, so you can put any of them inside
another: a menu in a card header, a field in a modal, a command palette in a
dialog.

## Start without styles

Classes add the looks, and `data-hl-*` attributes add the behavior. Leave the
classes out, and you get an unstyled component with working keys, roles, and
focus. It suits Tailwind CSS or a design system of your own.

Import `behavior.css` instead of the full stylesheet. It's about 1 kB and holds
only the rules that make components work, such as hiding the panels that aren't
selected:

```css
@import 'hydrateless/behavior.css';
```

```html
<div data-hl-tabs>
  <div role="tablist" aria-label="Billing" class="flex gap-4 border-b">
    <button role="tab" aria-selected="true" class="aria-selected:font-bold">Monthly</button>
    <button role="tab" aria-selected="false" class="aria-selected:font-bold">Yearly</button>
  </div>
  <div role="tabpanel" class="p-4">$9 a month</div>
  <div role="tabpanel" class="p-4" hidden>$90 a year</div>
</div>
```

Style from the ARIA attributes, as this example does with `aria-selected`. The
enhancers keep them current, so the look and the meaning can't disagree.

## Write your own enhancer

`defineEnhancer` gives your component what the built-in ones have: options from
attributes, events, cleanup, and safety on the server. You write what happens for
one element.

This one makes a star rating out of a row of buttons:

```ts
import { defineEnhancer, setAttrs, Events, Keys } from '@hydrateless/enhancers';

type RatingOptions = {
  defaultValue?: number;
  onValueChange?: (value: number) => void;
};
type RatingApi = { readonly value: number; setValue: (value: number) => void };

export const enhanceRating = defineEnhancer<RatingOptions, RatingApi>({
  name: 'rating',
  selector: '[data-hl-rating]',
  attributes: { defaultValue: 'number' },

  setup({ root, options, on, observe, emit }) {
    // Look the buttons up each time, so ones added later count too.
    const stars = () => Array.from(root.querySelectorAll('button'));
    let value = options.defaultValue ?? 0;

    const paint = () => {
      stars().forEach((star, index) => {
        const checked = index + 1 === value;
        setAttrs(star, { role: 'radio', 'aria-checked': String(checked) });
        star.tabIndex = checked || (value === 0 && index === 0) ? 0 : -1;
      });
    };

    const setValue = (next: number) => {
      value = Math.min(Math.max(next, 1), stars().length);
      paint();
      options.onValueChange?.(value);
      emit(Events.change, { value });
    };

    on(root, 'click', (event) => {
      const star = (event.target as HTMLElement).closest('button');
      if (star) setValue(stars().indexOf(star) + 1);
    });

    on<KeyboardEvent>(root, 'keydown', (event) => {
      if (event.key === Keys.ArrowRight) setValue(value + 1);
      else if (event.key === Keys.ArrowLeft) setValue(value - 1);
      else return;
      event.preventDefault();
      stars()[value - 1]?.focus();
    });

    setAttrs(root, { role: 'radiogroup' });
    observe(root, paint);
    paint();

    return {
      get value() {
        return value;
      },
      setValue,
    };
  },
});
```

```html
<div data-hl-rating data-hl-default-value="3" aria-label="Rating">
  <button type="button" aria-label="1 star">★</button>
  <button type="button" aria-label="2 stars">★</button>
  <button type="button" aria-label="3 stars">★</button>
</div>
```

### What `setup` receives

| Name         | What it does                                                             |
| ------------ | ------------------------------------------------------------------------ |
| `root`       | The element that matched the selector.                                   |
| `container`  | What the enhancer was called with, often the document.                   |
| `options`    | The defaults, attributes, and arguments, already combined.               |
| `on()`       | Adds an event listener, and removes it on cleanup.                       |
| `observe()`  | Calls you when children are added or removed.                            |
| `add()`      | Registers any other cleanup, such as clearing a timer.                   |
| `onUpdate()` | Calls you when someone changes the options with `update()`.              |
| `uid()`      | Makes a unique `id`.                                                     |
| `emit()`     | Sends an event from the root. Returns `false` if a listener canceled it. |

`attributes` says how to read each option from the HTML: `'boolean'`, `'number'`,
`'string'`, a list of allowed words, or a function that takes the text.

The package also exports the helpers the built-in enhancers use, for typeahead,
positioning, ids, and more. The
[generated reference](/reference#generated-reference) lists them.

### Run it

The auto-loader knows only the built-in components, so call yours next to it:

```js
import '@hydrateless/auto';
import { enhanceRating } from './rating.js';

enhanceRating();
```

In a framework, use `useEnhancer` instead. It starts and stops the enhancer with
your component. See [React](/frameworks/react#use-an-enhancer-directly),
[Vue](/frameworks/vue#use-an-enhancer-directly), or
[Svelte](/frameworks/svelte#use-an-enhancer-directly).
