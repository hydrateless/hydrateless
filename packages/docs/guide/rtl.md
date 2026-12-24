---
description: Set the text direction, and components mirror for Arabic, Hebrew, and other right-to-left languages.
---

# Right-to-Left

Set `dir` on the page, and components mirror for languages such as Arabic and
Hebrew. There's no second stylesheet:

```html
<html lang="ar" dir="rtl"></html>
```

Every example in these docs has an **LTR** button that switches its direction, so
you can see a component both ways. Here's one that starts from the left in
English and from the right in Arabic:

<Example component="breadcrumb" id="default" />

## Start and end

Options that name a side use `start` and `end` instead of left and right. `start`
is where a line of text begins: the left in English, and the right in Arabic.

```html
<dialog class="hl-drawer" data-hl-drawer data-hl-side="start">…</dialog>
<button class="hl-button" data-hl-tooltip="tip" data-hl-placement="end">Save</button>
<td data-hl-align="end">128</td>
```

Do the same in your own CSS, and it mirrors along with the components:

| Instead of         | Use                     |
| ------------------ | ----------------------- |
| `margin-left`      | `margin-inline-start`   |
| `padding-right`    | `padding-inline-end`    |
| `left: 0`          | `inset-inline-start: 0` |
| `text-align: left` | `text-align: start`     |

## Arrow keys

`Left` and `Right` follow what people see. In a right-to-left tab list, the next
tab is on the left, so `Left` moves to it. Menus, pagination, and button segments
work the same way. `Up`, `Down`, `Home`, and `End` never change.

Radio buttons and sliders use the browser's own keys.

## Mixed directions

`dir` works on part of a page too. Use it for a quote in another language, or to
keep code reading from left to right:

```html
<article dir="rtl">
  <p>…</p>
  <pre dir="ltr"><code>npm install hydrateless</code></pre>
</article>
```

Dropdowns and popovers are the exception. The browser places them by the
direction of the page, so inside a mixed section they
[line up with the wrong edge](https://github.com/hydrateless/hydrateless/issues/47).

## Icons

Mirror icons that point forward or back, such as arrows. Leave the others alone:

```css
.icon-arrow:dir(rtl) {
  scale: -1 1;
}
```

## Test it

Run `document.documentElement.dir = 'rtl'` in the browser's console. You don't
need to translate anything to find most problems.
