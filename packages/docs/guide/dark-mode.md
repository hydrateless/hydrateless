---
description: Dark mode follows the system by default. Add a switch, or set the scheme for part of a page.
---

# Dark Mode

Dark mode works as soon as you add the stylesheet. Pages follow the reader's
system setting, and native controls and scrollbars change with them.

## Choose a scheme

To override the system setting, put `data-hl-theme` on the root element. It
accepts `light` or `dark`:

```html
<html lang="en" data-hl-theme="dark"></html>
```

Without the attribute, the page goes back to the system setting.

## Add a switch

Apply the saved choice in the `<head>`, before the page paints, so it never
flashes the wrong colors:

```html
<script>
  const saved = localStorage.getItem('theme');
  if (saved) document.documentElement.dataset.hlTheme = saved;
</script>
```

Then change it from a control on the page:

```html
<label class="hl-field">
  <span class="hl-label">Theme</span>
  <span class="hl-select-wrapper">
    <select class="hl-select" id="theme">
      <option value="">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </span>
</label>

<script type="module">
  const root = document.documentElement;
  const select = document.querySelector('#theme');
  select.value = root.dataset.hlTheme ?? '';

  select.addEventListener('change', () => {
    if (select.value) {
      root.dataset.hlTheme = select.value;
      localStorage.setItem('theme', select.value);
    } else {
      delete root.dataset.hlTheme;
      localStorage.removeItem('theme');
    }
  });
</script>
```

## Set the scheme for part of a page

The attribute works on any element. Give that element a background and a text
color too, because it inherits those from the page:

```html
<aside class="sidebar" data-hl-theme="dark">…</aside>
```

```css
.sidebar {
  background: var(--hl-surface);
  color: var(--hl-fg);
}
```

## Change the dark colors

Each color holds both values in one place, using the CSS
[`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark)
function. When you change a color, give it both:

```css
:root {
  --hl-surface: light-dark(#fff, #1c1917);
  --hl-border: light-dark(#e7e5e4, #292524);
}
```

You can use `light-dark()` in your own styles as well. It follows the same
setting.

A few colors look right in both schemes and have one value, such as
`--hl-danger`. [Theming](/guide/theming#color-variables) lists them all.

## High contrast

When someone turns on a high-contrast mode in Windows, their chosen colors
replace the theme. Hydrateless switches its variables to match and keeps borders
and selected states visible.

One thing needs your help for now. In version %VERSION%, the labels of primary
buttons and badges, and of selected tabs, options, and page numbers,
[disappear in this mode](https://github.com/hydrateless/hydrateless/issues/64).
Until that's fixed, add this to your stylesheet:

```css
@media (forced-colors: active) {
  :root {
    --hl-primary-subtle: Canvas;
    --hl-primary-subtle-fg: CanvasText;
  }

  .hl-button[data-hl-intent='primary']:not(:disabled, [aria-disabled='true']),
  .hl-badge[data-hl-intent='primary'],
  :is(.hl-tabs, .hl-combobox, .hl-command) [aria-selected='true'],
  .hl-tab:has(input:checked),
  .hl-segmented-item:has(input:checked),
  .hl-pagination-item[aria-current='page'] {
    forced-color-adjust: none;
  }
}
```

## Test it

In Chrome or Edge, open the developer tools, press `Ctrl + Shift + P` (`Cmd +
Shift + P` on a Mac), and type "dark." In Playwright, use
`page.emulateMedia({ colorScheme: 'dark' })`.
