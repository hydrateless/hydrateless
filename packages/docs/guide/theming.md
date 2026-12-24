---
description: Change the colors, corners, type, and spacing of every component with CSS variables.
---

# Theming

Every color, corner, and space in Hydrateless is a CSS variable. Set one, and
every component that uses it changes. There's no config file and nothing to
rebuild.

```css
:root {
  --hl-primary: light-dark(#0f766e, #2dd4bf);
  --hl-primary-hover: light-dark(#115e59, #5eead4);
  --hl-radius-md: 0.75rem;
  --hl-font-sans: 'Inter', system-ui, sans-serif;
}
```

The [theme studio](/playground/theme) lets you try changes on real components
and copy the CSS.

## How the variables fit together

There are three kinds, and each builds on the one before it:

- **Ramps** are raw colors in 11 steps, such as `--hl-brand-600`.
- **Roles** say what a color is for, such as `--hl-surface` or `--hl-danger`.
  Most hold a light and a dark value.
- **Scales** are everything that isn't a color: spacing, type, corners, and
  timing.

Components read only roles and scales. That's why changing a role is enough.

## Change the brand color

To rebrand everything at once, replace the brand ramp. The primary button, focus
ring, and links all come from it:

```css
:root {
  --hl-brand-50: #f0fdfa;
  --hl-brand-100: #ccfbf1;
  --hl-brand-200: #99f6e4;
  --hl-brand-300: #5eead4;
  --hl-brand-400: #2dd4bf;
  --hl-brand-500: #14b8a6;
  --hl-brand-600: #0d9488;
  --hl-brand-700: #0f766e;
  --hl-brand-800: #115e59;
  --hl-brand-900: #134e4a;
  --hl-brand-950: #042f2e;
}
```

Two details to know:

- Set the ramp on `:root`. The roles pick up their colors there, so a ramp on a
  smaller part of the page has no effect.
- In dark mode, `--hl-primary-subtle` doesn't come from the ramp. If you use soft
  buttons or badges, set it too:

```css
:root {
  --hl-primary-subtle: light-dark(
    var(--hl-brand-50),
    color-mix(in oklab, var(--hl-brand-900) 50%, transparent)
  );
}
```

Check that text on `--hl-primary` still has enough contrast, and change
`--hl-primary-fg` if it doesn't. The theme studio shows the ratio.

## Theme part of a page

Set roles on any element, and the components inside it follow:

```css
.checkout {
  --hl-primary: light-dark(#15803d, #4ade80);
  --hl-primary-hover: light-dark(#166534, #86efac);
}
```

The font works a little differently, because components inherit it from the page.
Set the property along with the variable:

```css
.checkout {
  --hl-font-sans: 'Fraunces', serif;

  font-family: var(--hl-font-sans);
}
```

## Use your own design tokens

If you already have a design system, point the roles at it:

```css
:root {
  --hl-primary: var(--brand-primary);
  --hl-surface: var(--surface-1);
  --hl-fg: var(--text-1);
  --hl-radius-md: var(--radius-control);
}
```

If it has separate light and dark values, combine them:

```css
:root {
  --hl-bg: light-dark(var(--page-light), var(--page-dark));
}
```

## Change one component

Your own CSS always wins over the library's, so a plain class selector is enough.
See [CSS layers](/guide/css-layers) for the reason.

```css
.hl-card {
  border-radius: var(--hl-radius-2xl);
}
```

## Color variables

<TokenReference part="colors" />

## Scale variables

<TokenReference part="scales" />
