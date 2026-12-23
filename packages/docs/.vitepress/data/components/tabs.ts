import type { ComponentDoc } from '../types';
import { snippets, valueProps } from './_util';

export const tabs: ComponentDoc = {
  slug: 'tabs',
  name: 'Tabs',
  category: 'Disclosure',
  importName: 'Tabs',
  summary: 'Panels of content that share one space.',
  description:
    'Panels of related content that take turns in the same space. Build them from ARIA roles, or from radio buttons if they have to work without JavaScript. The enhancer gives both the same keyboard and screen reader behavior.',
  withoutJs: 'Tabs built with radios switch panels',
  native: '<button role="tab">',
  cssFile: 'tabs.css',
  enhancer: { fn: 'enhanceTabs', subpath: '@hydrateless/enhancers/tabs' },
  demos: [
    {
      id: 'default',
      title: 'From roles',
      description:
        'Arrow keys move between the tabs, and `Enter` or `Space` selects one. Without JavaScript, the first panel shows and the tabs do nothing.',
      layout: 'fill',
      render: () =>
        `<div class="hl-tabs" data-hl-tabs>
  <div role="tablist" aria-label="Product">
    <button role="tab" id="overview-tab" aria-controls="overview" aria-selected="true" data-hl-value="overview">Overview</button>
    <button role="tab" id="features-tab" aria-controls="features" aria-selected="false" tabindex="-1" data-hl-value="features">Features</button>
    <button role="tab" id="pricing-tab" aria-controls="pricing" aria-selected="false" tabindex="-1" data-hl-value="pricing">Pricing</button>
  </div>
  <div role="tabpanel" id="overview" aria-labelledby="overview-tab" tabindex="0">Accessible components that start with HTML.</div>
  <div role="tabpanel" id="features" aria-labelledby="features-tab" tabindex="0" hidden>CSS first, optional enhancers, and themes built on variables.</div>
  <div role="tabpanel" id="pricing" aria-labelledby="pricing-tab" tabindex="0" hidden>Free and open source under the MIT license.</div>
</div>`,
      code: snippets({
        use: ['Tab', 'TabList', 'TabPanel', 'Tabs'],
        model: { prop: 'value', as: 'tab', initial: `'overview'` },
        markup: () =>
          `<Tabs $model>
  <TabList aria-label="Product">
    <Tab value="overview">Overview</Tab>
    <Tab value="features">Features</Tab>
    <Tab value="pricing">Pricing</Tab>
  </TabList>
  <TabPanel>Accessible components that start with HTML.</TabPanel>
  <TabPanel>CSS first, optional enhancers, and themes built on variables.</TabPanel>
  <TabPanel>Free and open source under the MIT license.</TabPanel>
</Tabs>`,
      }),
    },
    {
      id: 'css-only',
      title: 'From radios',
      description:
        'Each tab is a label around a radio, and CSS shows the panel in the same position. This works for up to eight tabs. When the enhancer runs, it upgrades the same markup to real tabs.',
      layout: 'fill',
      render: () =>
        `<div class="hl-tabs" data-hl-tabs>
  <div class="hl-tablist">
    <label class="hl-tab"><input type="radio" name="billing" value="monthly" checked /> Monthly</label>
    <label class="hl-tab"><input type="radio" name="billing" value="yearly" /> Yearly</label>
  </div>
  <div class="hl-tabpanels">
    <div class="hl-tabpanel">$9 a month, billed today.</div>
    <div class="hl-tabpanel">$90 a year, which saves you $18.</div>
  </div>
</div>`,
    },
    {
      id: 'vertical',
      title: 'Vertical, automatic',
      description:
        'A vertical list uses `Up` and `Down`. Automatic activation selects a tab as soon as it gets focus, which feels quicker when the panels are already on the page.',
      layout: 'fill',
      render: () =>
        `<div class="hl-tabs" data-hl-tabs data-hl-activation="automatic">
  <div role="tablist" aria-label="Settings" aria-orientation="vertical">
    <button role="tab" id="profile-tab" aria-controls="profile" aria-selected="true">Profile</button>
    <button role="tab" id="billing-tab" aria-controls="billing" aria-selected="false" tabindex="-1">Billing</button>
  </div>
  <div role="tabpanel" id="profile" aria-labelledby="profile-tab" tabindex="0">Your name and photo.</div>
  <div role="tabpanel" id="billing" aria-labelledby="billing-tab" tabindex="0" hidden>Your plan and receipts.</div>
</div>`,
      code: snippets({
        use: ['Tab', 'TabList', 'TabPanel', 'Tabs'],
        markup: () =>
          `<Tabs orientation="vertical" activation="automatic" defaultValue="profile">
  <TabList aria-label="Settings">
    <Tab value="profile">Profile</Tab>
    <Tab value="billing">Billing</Tab>
  </TabList>
  <TabPanel>Your name and photo.</TabPanel>
  <TabPanel>Your plan and receipts.</TabPanel>
</Tabs>`,
      }),
    },
  ],
  props: [
    ...valueProps({
      type: 'string',
      what: 'The selected tab',
      initial: 'The tab selected at first. Without it, the first tab is.',
      change: 'Called with the new tab after the selection changes.',
    }),
    {
      name: 'activation',
      type: `'manual' | 'automatic'`,
      default: `'manual'`,
      description:
        'With `manual`, arrow keys move focus and `Enter` selects. With `automatic`, moving focus selects.',
    },
    {
      name: 'orientation',
      type: `'horizontal' | 'vertical'`,
      default: `'horizontal'`,
      description: 'Lay the tabs out in a row or a column, and match the arrow keys to it.',
    },
    {
      name: 'Tab.value',
      type: 'string',
      default: 'Position',
      description:
        'Identifies the tab in `value`. Panels match tabs by position, so they have no value.',
    },
    {
      name: 'Tab.disabled',
      type: 'boolean',
      default: 'false',
      description: 'Skip the tab in keyboard navigation and block selecting it.',
    },
  ],
  events: [
    {
      name: 'hl:change',
      detail: '{ value: string }',
      description: 'The selected tab changed.',
    },
  ],
  tokens: [
    { name: '--hl-surface-2', description: 'Background of the selected tab.' },
    { name: '--hl-border', description: 'Outer border and the line below the tabs.' },
    { name: '--hl-radius-lg', description: 'Outer corner radius.' },
    { name: '--hl-radius-sm', description: 'Corner radius of a tab.' },
    { name: '--hl-focus-ring', description: 'Focus outline.' },
  ],
  a11y: [
    'Give the tab list an `aria-label` that says what the tabs have in common.',
    'The tab list is one tab stop, and each panel is focusable so keyboard users can reach it next.',
    "If you render the roles yourself, connect each tab to its panel with `id`, `aria-controls`, and `aria-labelledby`. When they're missing, the enhancer adds them.",
  ],
  keyboard: [
    { keys: 'Tab', action: 'Move to the selected tab, then to its panel.' },
    { keys: 'Left / Right', action: 'Move between tabs in a row.' },
    { keys: 'Up / Down', action: 'Move between tabs in a column.' },
    { keys: 'Home / End', action: 'Move to the first or last tab.' },
    { keys: 'Enter / Space', action: 'Select the focused tab.' },
  ],
  related: ['accordion', 'segmented-control'],
};
