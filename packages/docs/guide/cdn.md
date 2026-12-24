---
description: Use Hydrateless from a CDN with two tags and no build step.
---

# CDN Usage

You don't need a build step to use Hydrateless. Add a stylesheet and a script to
any HTML page:

```html
<link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/hydrateless.min.css" />
<script
  type="module"
  src="https://unpkg.com/@hydrateless/auto@%MINOR%/dist/hydrateless.js"
></script>
```

The script has every enhancer in one file, about 17 kB compressed. It enhances
the components it finds and keeps watching for new ones. If you only use
components that need no JavaScript, leave it out.

## Try it

Save this as an HTML file and open it:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Hydrateless</title>
    <link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/hydrateless.min.css" />
    <script
      type="module"
      src="https://unpkg.com/@hydrateless/auto@%MINOR%/dist/hydrateless.js"
    ></script>
  </head>
  <body>
    <button class="hl-button" command="show-modal" commandfor="hello">Say hello</button>

    <dialog class="hl-modal" id="hello" data-hl-modal closedby="any">
      <div class="hl-modal-header">Hello</div>
      <div class="hl-modal-body">This dialog opens without the script, too.</div>
      <div class="hl-modal-footer">
        <button class="hl-button" command="close" commandfor="hello">Close</button>
      </div>
    </dialog>
  </body>
</html>
```

## Choose a version

Until 1.0, a new minor version can include breaking changes. Pin the minor
version, as the examples here do, to get fixes and nothing else. The
[migration guide](/guide/migration) covers each upgrade.

| Version      | What you get                                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@%MINOR%`   | The latest fixes for this version. Best for most sites.                                                                                            |
| `@%VERSION%` | Exactly this release, every time. Needed for [subresource integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity). |
| `@latest`    | The newest release, breaking changes included. Only for experiments.                                                                               |

## Use fewer styles

Each component has its own file, named after its import: `button.css`,
`radio-group.css`, `command-palette.css`. Load the three base files first:

```html
<link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/reset.css" />
<link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/tokens.css" />
<link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/theme.css" />
<link rel="stylesheet" href="https://unpkg.com/hydrateless@%MINOR%/dist/button.css" />
```

The minified file with everything is about 10 kB compressed, so this rarely
saves much. To style everything yourself, load
[`behavior.css`](/guide/composing#start-without-styles) on its own.

## Set options

The script takes no options, so set them in your markup:

```html
<div class="hl-tabs" data-hl-tabs data-hl-activation="automatic">…</div>
<div class="hl-toast-region" data-hl-toast-region data-hl-duration="8000"></div>
```

[Data Attributes](/guide/data-attributes) explains the names and values.

## Start it yourself

To enhance only part of a page, or to handle errors, put `data-hl-manual` on
`<html>` and call `autoSync`:

```html
<html lang="en" data-hl-manual>
  …
  <script type="module">
    import { autoSync } from 'https://unpkg.com/@hydrateless/auto@%MINOR%/dist/hydrateless.js';

    const stop = autoSync(document.querySelector('main'), {
      onError: (error, component) => console.warn(component, error),
    });
  </script>
</html>
```

It enhances what's inside the element you pass, not the element itself. Call
`stop()` to undo everything.

## Use jsDelivr

The same files are on jsDelivr. Replace `https://unpkg.com/` with
`https://cdn.jsdelivr.net/npm/`.
