---
description: Why your CSS always beats the library's, and how to fit Hydrateless into your own layers.
---

# CSS Layers

Hydrateless puts all its styles in
[cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer). CSS
outside a layer always beats CSS inside one, so **your styles win**. You never
need `!important` or a longer selector.

```css
/* Wins, even though the library's selectors are more specific. */
.hl-button {
  border-radius: 99px;
}
```

## The layers

There are four, from weakest to strongest:

```css
@layer reset, tokens, theme, components;
```

| Layer        | What's in it                                                           |
| ------------ | ---------------------------------------------------------------------- |
| `reset`      | Border-box sizing, no default margins, form controls that inherit type |
| `tokens`     | The CSS variables and the color scheme                                 |
| `theme`      | The page's background, text color, and font                            |
| `components` | Every component                                                        |

## Watch out for older resets

The same rule works against you if another stylesheet isn't in a layer. A reset
like this one removes the background from every Hydrateless button:

```css
button {
  background: none;
}
```

Put the reset in a layer that comes first, and the components win again:

```css
@layer base, reset, tokens, theme, components;

@import './old-reset.css' layer(base);
@import 'hydrateless';
```

## Fit it into your own layers

If your app uses layers, import Hydrateless into one of them. Its own layers move
inside:

```css
@layer vendor, app;

@import 'hydrateless' layer(vendor);

@layer app {
  .hl-card {
    border-radius: 0;
  }
}
```

### With Tailwind CSS

Tailwind CSS 4 uses layers too. Put Hydrateless between its base styles and its
utilities, so utilities can adjust a component:

```css
@layer theme, base, hydrateless, components, utilities;

@import 'tailwindcss';
@import 'hydrateless' layer(hydrateless);
```

```html
<button class="hl-button mt-4 rounded-full">Save</button>
```
