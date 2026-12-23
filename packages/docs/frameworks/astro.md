---
description: Use Hydrateless in Astro with plain HTML, one script tag, and framework islands where you want them.
---

# Astro

Astro sends HTML, and Hydrateless components are HTML, so they fit together
without a special package. Write the markup in your `.astro` files, and load the
enhancers with one script.

## Install

<InstallTabs packages="hydrateless @hydrateless/auto" />

## Set up a layout

Import the stylesheet and the auto-loader in a layout that every page uses:

```astro
---
// src/layouts/Base.astro
import 'hydrateless/hydrateless.css';

const { title } = Astro.props;
---

<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title}</title>
  </head>
  <body>
    <slot />
    <script>
      import '@hydrateless/auto';
    </script>
  </body>
</html>
```

Then use any component in a page. Copy the HTML from the
[component pages](/components/):

```astro
---
// src/pages/index.astro
import Base from '../layouts/Base.astro';
---

<Base title="Home">
  <button class="hl-button" command="show-modal" commandfor="welcome">Open</button>
  <dialog class="hl-modal" id="welcome" data-hl-modal closedby="any">
    <div class="hl-modal-header">Welcome</div>
    <div class="hl-modal-body">This opens before any script loads.</div>
  </dialog>
</Base>
```

The auto-loader is about 1.5 kB compressed, and it loads an enhancer only when
the page has a component that uses it.

## Load one enhancer

If only one page needs JavaScript, you can skip the auto-loader. Install
`@hydrateless/enhancers`, and import what that page uses:

```astro
<div class="hl-tabs" data-hl-tabs>…</div>

<script>
  import { enhanceTabs } from '@hydrateless/enhancers/tabs';

  enhanceTabs();
</script>
```

## Use view transitions

Astro's client router swaps the page without reloading it. The auto-loader
notices new components and enhances them, so there's nothing to add. If you call
enhancers yourself, run them after each navigation:

```js
document.addEventListener('astro:page-load', () => enhanceTabs());
```

## Use framework components

You can use the [React](/frameworks/react), [Vue](/frameworks/vue), or
[Svelte](/frameworks/svelte) components as islands. Put a component and its parts
in one file, because parts can't find each other across separate islands:

```tsx
// src/components/BillingTabs.tsx
import { Tab, TabList, TabPanel, Tabs } from '@hydrateless/react';

export default function BillingTabs() {
  return (
    <Tabs>
      <TabList aria-label="Billing">
        <Tab>Monthly</Tab>
        <Tab>Yearly</Tab>
      </TabList>
      <TabPanel>$9 a month</TabPanel>
      <TabPanel>$90 a year</TabPanel>
    </Tabs>
  );
}
```

```astro
---
import BillingTabs from '../components/BillingTabs';
---

<BillingTabs client:visible />
```

This needs Astro's integration for the framework, such as `@astrojs/react`.
