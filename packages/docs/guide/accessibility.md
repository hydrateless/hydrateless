---
description: What Hydrateless handles for keyboard and screen reader users, what's left to you, and every key that works.
---

# Accessibility

Hydrateless starts with elements that are already accessible: a real button, a
real checkbox, a real dialog. Enhancers add what those elements lack, such as
arrow keys in a tab list. The patterns follow the
[ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) from the W3C.

Every component is checked with [axe](https://github.com/dequelabs/axe-core) in
three browser engines, with JavaScript on and off. Automated checks catch only
some problems, so test your own pages with a keyboard and a screen reader too.

## What you need to do

A component can't know what your page means. These parts are yours:

- **Label everything.** Every input needs a label, and every icon button needs an
  `aria-label`. Tab lists, menus, and dialogs need a name as well.
- **Use headings in order.** A card title or a dialog heading has to fit the page
  around it.
- **Say it in words.** Don't rely on color alone for a status or an error.
- **Write useful link text.** "Read the report" works out of context. "Click here"
  doesn't.
- **Add a [skip link](/components/skip-link).** It's one line, and it saves
  keyboard users a lot of presses.

If you write the HTML yourself, copy the ARIA attributes from the examples along
with the classes. The framework components add most of them for you.

## Focus

- **Dialogs** keep focus inside while they're open. The browser makes the rest of
  the page inert and returns focus when the dialog closes.
- **Popovers and dropdowns** return focus to their button on `Esc`. If someone
  clicks elsewhere, focus stays where they clicked.
- **Menus** return focus to the item that opened the submenu.
- **Tooltips** never take focus.

Every control shows a focus ring for keyboard users. Change its color with
`--hl-ring`, but keep it easy to see.

## Announcements

- A **toast** is read when the screen reader finishes what it's saying. One with
  the `danger` intent interrupts.
- An **alert** needs a role to be read when it appears: `role="alert"` interrupts,
  and `role="status"` waits its turn. The framework components use
  `role="alert"`, so pass `role="status"` for anything that isn't urgent.
- A **spinner** has `role="status"` and a label.

An element that's there when the page loads is read in order with everything
else, whatever its role.

## Disabled items

Use `disabled` on buttons, and `aria-disabled="true"` on options in a list. Arrow
keys skip disabled items, and choosing one does nothing.

## Motion and contrast

With reduced motion turned on, nothing slides, spins, or fades. In a
high-contrast mode, components use the system's colors and keep their borders.
See [Motion](/guide/motion#less-motion) and
[Dark Mode](/guide/dark-mode#high-contrast).

The default colors meet the WCAG AA contrast ratio for text. If you change them,
check the ratio again. The [theme studio](/playground/theme) shows it as you go.

## Keyboard reference

`Left` and `Right` follow the direction of the text, so they swap in a
right-to-left page.

<KeyboardReference />
