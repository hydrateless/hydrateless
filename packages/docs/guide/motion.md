---
description: How long things take to move, how to change it, and what happens when people ask for less motion.
---

# Motion

Movement in Hydrateless is short and there to explain a change: where a panel
came from, or that a press registered. All of it is CSS, and it's off for people
who ask for less motion.

## Speed and easing

| Variable               | Default | Used for                                                                      |
| ---------------------- | ------- | ----------------------------------------------------------------------------- |
| `--hl-duration-fast`   | 120 ms  | Hover and focus, check marks, switches, carets, popovers, menus, and tooltips |
| `--hl-duration-base`   | 180 ms  | Modals, toasts, dismissed alerts, interactive cards, and progress             |
| `--hl-duration-slow`   | 280 ms  | Drawers                                                                       |
| `--hl-ease-standard`   |         | Almost everything                                                             |
| `--hl-ease-emphasized` |         | Drawers, check marks, and radio dots                                          |

Change them for the whole site or for one part of it:

```css
:root {
  --hl-duration-fast: 80ms;
  --hl-duration-base: 120ms;
}
```

Setting all three to `0ms` turns off transitions. Spinners, skeletons, loading
buttons, and progress bars of unknown length loop at their own speed.

## Opening and closing

Overlays fade in with CSS alone. `@starting-style` gives the browser a place to
start from, and `allow-discrete` keeps the element on screen until it has faded
out:

```css
.hl-popover {
  transition:
    opacity var(--hl-duration-fast) var(--hl-ease-standard),
    translate var(--hl-duration-fast) var(--hl-ease-standard),
    display var(--hl-duration-fast) allow-discrete,
    overlay var(--hl-duration-fast) allow-discrete;
}
```

You can use the same technique for your own components, or replace what a
component does. This drawer fades instead of sliding:

```css
.hl-drawer {
  translate: none;
  transition:
    opacity var(--hl-duration-slow),
    display var(--hl-duration-slow) allow-discrete,
    overlay var(--hl-duration-slow) allow-discrete;

  &:not([open]) {
    translate: none;
    opacity: 0;
  }

  @starting-style {
    &[open] {
      translate: none;
      opacity: 0;
    }
  }
}
```

## Less motion

When someone turns on reduced motion in their system settings:

- All three durations become `0ms`, so everything opens and closes at once.
- Spinners hold still as an arc, and so do loading buttons.
- Skeletons and progress bars of unknown length stop moving.

Use the variables in your own transitions, and they follow the setting too:

```css
.my-card {
  transition: box-shadow var(--hl-duration-fast) var(--hl-ease-standard);
}
```

If you set your own durations on `:root`, your values also apply to people who
asked for less motion. Keep them inside a media query:

```css
@media (prefers-reduced-motion: no-preference) {
  :root {
    --hl-duration-base: 240ms;
  }
}
```

## Test it

In Chrome or Edge, open the developer tools, press `Ctrl + Shift + P` (`Cmd +
Shift + P` on a Mac), and type "reduced motion." In Playwright, use
`page.emulateMedia({ reducedMotion: 'reduce' })`.
