import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { allComponents } from '../../docs/.vitepress/data/registry';

test('every knob changes the HTML and each available framework example', () => {
  for (const component of allComponents) {
    for (const demo of component.demos) {
      const defaults = Object.fromEntries(
        (demo.knobs ?? []).map((knob) => [knob.id, knob.default]),
      );
      for (const knob of demo.knobs ?? []) {
        const next =
          knob.type === 'boolean'
            ? !knob.default
            : knob.type === 'select'
              ? knob.options
                  .map((option) => (typeof option === 'string' ? option : option.value))
                  .find((value) => value !== knob.default)!
              : knob.type === 'number'
                ? knob.default === knob.min
                  ? knob.max!
                  : (knob.min ?? 0)
                : 'New label <with> "quotes" & {braces}';
        for (const [framework, render] of Object.entries({ html: demo.render, ...demo.code })) {
          expect(
            render({ ...defaults, [knob.id]: next }),
            `${component.slug}/${demo.id}/${knob.id}/${framework}`,
          ).not.toEqual(render(defaults));
        }
      }
    }
  }
});

test('framework preference persists across navigation without leaking controls or hydration errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (/hydration/i.test(message.text())) errors.push(message.text());
  });
  await page.goto('/components/button');
  const first = page.locator('.hl-demo-block').first();
  await first
    .getByRole('group', { name: 'Code language' })
    .getByRole('button', { name: 'Svelte', exact: true })
    .click();
  await first.getByLabel('Disabled', { exact: true }).check();
  await page.locator('.docs-related-card').filter({ hasText: 'Badge' }).click();
  await expect(page.locator('.hl-cmp h1')).toHaveText('Badge');
  await expect(page.locator('.hl-knobs').getByLabel('Label', { exact: true })).toHaveValue(
    'Active',
  );
  await expect(first.locator('.docs-code code')).toContainText("from '@hydrateless/svelte'");
  await page.reload();
  await expect(first.getByRole('button', { name: 'Svelte', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(errors).toEqual([]);
});

test('copy buttons copy the displayed source and report clipboard errors', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copied = text;
        },
      },
    });
  });
  await page.goto('/components/button');
  const demo = page.locator('.hl-demo-block').first();
  await demo.getByRole('button', { name: 'Copy code', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-copied',
    (await demo.locator('.docs-code code').textContent())!,
  );
  await expect(demo.getByRole('status')).toHaveText('Code copied.');
  await demo.getByLabel('Label', { exact: true }).fill('Changed');
  await expect(demo.getByRole('status')).toBeEmpty();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('Denied');
        },
      },
    });
  });
  await demo.getByRole('button', { name: 'Copy code', exact: true }).click();
  await expect(demo.getByRole('status')).toContainText('Clipboard unavailable');
  await page.goto('/guide/getting-started');
  const install = page.locator('.docs-install').first();
  for (const [manager, command] of [
    ['npm', 'npm install'],
    ['pnpm', 'pnpm add'],
    ['yarn', 'yarn add'],
    ['bun', 'bun add'],
  ]) {
    await install.getByRole('button', { name: manager, exact: true }).click();
    await expect(install.locator('code')).toContainText(command);
    await expect(install.getByRole('button', { name: manager, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
});

test('native previews remain usable with all page JavaScript disabled', async ({
  browser,
  baseURL,
}) => {
  // Focusing scrolls smoothly otherwise, which moves the boxes measured below.
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const component of allComponents) {
    await page.goto(`/components/${component.slug}`);
    await expect(page.locator('.hl-cmp h1')).toHaveText(component.name);
    await expect(page.locator('.hl-demo-stage')).toHaveCount(component.demos.length);
    await expect(page.locator('[data-hl-ready]')).toHaveCount(0);
  }
  await page.goto('/components/combobox');
  const input = page.locator('.hl-demo-stage input');
  await input.focus();
  const list = page.locator('.hl-demo-stage [role="listbox"]');
  await expect(list).toBeVisible();
  const anchor = (await input.boundingBox())!;
  const panel = (await list.boundingBox())!;
  expect(Math.abs(panel.x - anchor.x)).toBeLessThan(3);
  expect(Math.abs(panel.width - anchor.width)).toBeLessThan(3);
  expect(panel.y >= anchor.y + anchor.height || panel.y + panel.height <= anchor.y + 1).toBe(true);
  await page.goto('/components/tooltip');
  const trigger = page.locator('.hl-demo-stage button');
  await trigger.focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
  const tip = (await page.getByRole('tooltip').boundingBox())!;
  const target = (await trigger.boundingBox())!;
  expect(Math.abs(tip.y - target.y)).toBeLessThan(100);
  await page.goto('/components/tabs');
  const baseline = page.locator('.hl-demo-stage').nth(1);
  await baseline.locator('label').nth(1).click();
  await expect(baseline.locator('.hl-tabpanel').nth(1)).toBeVisible();
  await expect(baseline.locator('.hl-tabpanel').first()).toBeHidden();
  await page.goto('/components/skip-link');
  const skip = page.locator('.hl-demo-stage a');
  await skip.focus();
  await skip.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await context.close();
});

test('the homepage switch swaps in plain HTML and back, and both states pass accessibility checks', async ({
  page,
}) => {
  await page.goto('/');
  const bench = page.locator('.docs-bench');
  await expect(bench).toHaveAttribute('data-demo-ready', '');
  const toggle = bench.getByRole('switch');
  for (const enabled of [true, false, true]) {
    await expect(toggle).toHaveAttribute('aria-checked', String(enabled));
    // With JavaScript, the radio tabs become a tab list. Either way, they switch.
    await expect(bench.getByRole('tab')).toHaveCount(enabled ? 2 : 0);
    await expect(bench.locator('.hl-tabpanel').first()).toBeVisible();
    await bench.locator('.hl-tab').nth(1).click();
    await expect(bench.locator('.hl-tabpanel').nth(1)).toBeVisible();
    await expect(bench.locator('.hl-tabpanel').first()).toBeHidden();
    // Only the enhancer keeps a single section open.
    await bench.locator('summary').nth(1).click();
    await expect(bench.locator('details[open]')).toHaveCount(enabled ? 1 : 2);
    await bench.getByRole('button', { name: 'Delete project' }).click();
    await expect(bench.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(bench.getByRole('dialog')).toBeHidden();
    const result = await new AxeBuilder({ page })
      .include('.docs-bench')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })),
      `JavaScript ${enabled ? 'on' : 'off'}`,
    ).toEqual([]);
    await toggle.click();
  }
});

test('guide demos run the same example as the component page', async ({ page }) => {
  await page.goto('/guide/getting-started');
  const demo = page.locator('.hl-demo-block');
  await expect(demo).toHaveAttribute('data-demo-ready', '');
  for (const js of [true, false]) {
    if (!js) await demo.getByRole('button', { name: 'JS: On', exact: true }).click();
    await demo.locator('.hl-demo-stage').getByRole('button', { name: 'Delete project' }).click();
    await expect(demo.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(demo.getByRole('dialog')).toBeHidden();
  }
});

test('every page passes accessibility checks and fits every screen size', async ({ page }) => {
  test.slow();
  for (const path of [
    '/',
    '/components/',
    '/playground/theme',
    '/reference',
    '/guide/getting-started',
    '/guide/cdn',
    '/guide/browser-support',
    '/guide/migration',
    '/guide/theming',
    '/guide/dark-mode',
    '/guide/css-layers',
    '/guide/motion',
    '/guide/rtl',
    '/guide/data-attributes',
    '/guide/accessibility',
    '/guide/forms',
    '/guide/ssr',
    '/guide/composing',
    '/frameworks/react',
    '/frameworks/vue',
    '/frameworks/svelte',
    '/frameworks/astro',
  ]) {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(
        result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })),
        `${path}, ${colorScheme}`,
      ).toEqual([]);
    }
    for (const width of [1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        `${path} at ${width}px`,
      ).toBeLessThanOrEqual(0);
    }
  }
});

test('the gallery filters by name and by CSS-only components', async ({ page }) => {
  await page.goto('/components/');
  const cards = page.locator('.docs-gallery-card');
  const search = page.getByRole('searchbox', { name: 'Filter components' });
  await expect(cards).toHaveCount(allComponents.length);
  await expect(async () => {
    await search.fill('dialog');
    await expect(cards).not.toHaveCount(allComponents.length, { timeout: 500 });
  }).toPass();
  await expect(cards.getByRole('link', { name: 'Modal', exact: true })).toBeVisible();
  await search.fill('');
  await page.getByRole('checkbox', { name: 'CSS only' }).check();
  await expect(cards).toHaveCount(allComponents.filter((component) => !component.enhancer).length);
  await search.fill('no such component');
  await expect(cards).toHaveCount(0);
  await page.getByRole('button', { name: 'Show all components' }).click();
  await expect(cards).toHaveCount(allComponents.length);
});

test('local navigation and avatar assets resolve and the gallery lists all components', async ({
  page,
  request,
}) => {
  await page.goto('/components/');
  await expect(page.locator('.docs-gallery-card')).toHaveCount(allComponents.length);
  for (const path of [
    '/',
    '/guide/getting-started',
    '/playground/theme',
    ...allComponents.map((component) => `/components/${component.slug}`),
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
  await page.goto('/components/avatar');
  for (const img of await page.locator('.hl-demo-stage img').all()) {
    await expect(img).toHaveJSProperty('complete', true);
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test('every button and badge color combination has readable text in light and dark mode', async ({
  page,
}) => {
  for (const slug of ['button', 'badge']) {
    await page.goto(`/components/${slug}`);
    const demo = page.locator('.hl-demo-block').first();
    await expect(demo).toHaveAttribute('data-demo-ready', '');
    const definition = allComponents.find((component) => component.slug === slug)!.demos[0];
    const markup = ['neutral', 'primary', 'danger', 'success', 'warning', 'info']
      .flatMap((intent) =>
        (slug === 'button'
          ? ['solid', 'soft', 'outline', 'ghost', 'link']
          : ['solid', 'soft', 'outline']
        ).map((variant) =>
          definition.render({ intent, variant, size: 'md', label: `${intent} ${variant}` }),
        ),
      )
      .join('');
    await demo.locator('.hl-demo-stage').evaluate((element, html) => {
      element.innerHTML = html;
    }, markup);
    for (const theme of ['light', 'dark']) {
      await demo.locator('.hl-demo-preview').evaluate(async (element, mode) => {
        (element as HTMLElement).dataset.hlTheme = mode;
        // Contrast applies to the settled theme, not interpolated transition colors.
        await Promise.all(
          element.getAnimations({ subtree: true }).map((animation) => animation.finished),
        );
      }, theme);
      const result = await new AxeBuilder({ page })
        .include('.hl-demo-stage')
        .withRules(['color-contrast'])
        .analyze();
      expect(
        result.violations.map((violation) => violation.nodes.map((node) => node.html)),
        `${slug}, ${theme}`,
      ).toEqual([]);
    }
  }
});

test('native popup anchors stay with their own instance', async ({ page }) => {
  for (const slug of ['combobox', 'tooltip']) {
    await page.goto(`/components/${slug}`);
    const demo = page.locator('.hl-demo-block').first();
    await demo.getByRole('button', { name: 'JS: On', exact: true }).click();
    const stage = demo.locator('.hl-demo-stage');
    const definition = allComponents.find((component) => component.slug === slug)!.demos[0];
    const html = definition.render({});
    await stage.evaluate((element, markup) => {
      element.innerHTML = `<div style="margin-bottom:150px">${markup.replaceAll('copy-tip', 'first-tip')}</div><div>${markup.replaceAll('copy-tip', 'second-tip')}</div>`;
    }, html);
    // Native tooltips appear for keyboard focus (:focus-visible), not merely
    // programmatic focus while the browser is still in pointer modality.
    await page.keyboard.press('Tab');
    for (const index of [0, 1]) {
      const trigger = stage.locator(slug === 'combobox' ? 'input' : 'button').nth(index);
      await trigger.focus();
      const popup = stage
        .locator(slug === 'combobox' ? '[role="listbox"]' : '[role="tooltip"]')
        .nth(index);
      await expect(popup).toBeVisible();
      const anchor = (await trigger.boundingBox())!;
      const panel = (await popup.boundingBox())!;
      if (slug === 'combobox') {
        expect(Math.abs(panel.x - anchor.x)).toBeLessThan(3);
        expect(panel.y >= anchor.y + anchor.height || panel.y + panel.height <= anchor.y + 1).toBe(
          true,
        );
      } else {
        expect(Math.abs(panel.x + panel.width / 2 - anchor.x - anchor.width / 2)).toBeLessThan(3);
        expect(Math.abs(panel.y - anchor.y)).toBeLessThan(100);
      }
    }
  }
});

test('theme studio keeps generated text readable and focus colors in sync', async ({ page }) => {
  await page.goto('/playground/theme');
  const studio = page.locator('.docs-studio');
  await expect(studio).toHaveAttribute('data-studio-ready', '');
  const light = studio.getByRole('region', { name: 'Light preview' });
  const color = studio.getByRole('textbox', { name: 'Primary color', exact: true });
  for (const value of ['#ffff00', '#ffffff', '#000000', '#808080', '#ff0000', '#00ff00']) {
    await color.fill(value);
    for (const scheme of ['Light', 'Dark']) {
      await studio
        .getByRole('region', { name: `${scheme} preview` })
        .getByRole('button', { name: 'Save', exact: true })
        .hover();
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations !== Infinity)
            .map((a) => a.finished.catch(() => {})),
        ),
      );
      const result = await new AxeBuilder({ page })
        .include(`.docs-studio-preview[data-hl-theme='${scheme.toLowerCase()}']`)
        .withRules(['color-contrast'])
        .analyze();
      const failures = result.violations.flatMap((v) => v.nodes.map((n) => n.html));
      const isLink = (html: string) => html.startsWith('<a ');
      expect(
        failures.filter((html) => !isLink(html)),
        `${scheme}/${value}`,
      ).toEqual([]);
      // Links use the chosen color as is, so the studio has to say when they're hard to read.
      if (failures.some(isLink)) {
        await expect(
          studio
            .getByRole('row', { name: /^Links/ })
            .getByRole('cell')
            .nth(scheme === 'Light' ? 0 : 1),
        ).toContainText('too low');
      }
    }
  }
  await color.fill('#1f7a4d');
  const ring = await light.evaluate((el) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--hl-ring)';
    el.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  });
  expect(ring).not.toBe('rgb(59, 130, 246)');
  await light.getByRole('switch').focus();
  await expect(light.getByRole('switch')).toHaveCSS('outline-color', ring);
});

test('without JavaScript, the homepage stays readable and hides dead controls', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
    colorScheme: 'light',
  });
  const page = await context.newPage();
  await page.goto('/');
  // Dark text on a solid bar: nothing marks the bar as sitting over the hero.
  await expect(page.locator('.VPNavBar')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('.VPNavBarTitle .title')).not.toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.locator('.docs-bench-switch')).toBeHidden();
  await expect(page.getByText("It's off already.")).toBeVisible();

  await page.goto('/components/tabs');
  await expect(page.locator('.hl-demo-toolbar').first()).toBeHidden();
  await expect(page.locator('.docs-copy').first()).toBeHidden();

  await page.goto('/playground/theme');
  await expect(page.getByText('The studio needs JavaScript.')).toBeVisible();
  await context.close();
});

test('high contrast keeps the studio swatches and marks the chosen one', async ({
  browser,
  browserName,
  baseURL,
}) => {
  const context = await browser.newContext({ forcedColors: 'active', baseURL });
  const page = await context.newPage();
  await page.goto('/playground/theme');
  const forest = page.getByRole('button', { name: 'Forest' });
  await forest.click();
  await expect(forest.locator('i')).toHaveCSS('background-color', 'rgb(31, 122, 77)');
  // Safari has no forced colors mode, so its normal pressed style applies.
  const active = await page.evaluate(() => matchMedia('(forced-colors: active)').matches);
  expect(active).toBe(browserName !== 'webkit');
  await expect(forest).toHaveCSS('border-top-width', active ? '2px' : '1px');
  await context.close();
});

test('menus over the homepage hero use readable colors', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    for (const menu of ['.VPNavBarMenuGroup', '.VPNavBarExtra']) {
      await page.locator(menu).hover();
      await expect(page.locator(`${menu} .menu`)).toHaveCSS('opacity', '1');
      const result = await new AxeBuilder({ page })
        .include(`${menu} .menu`)
        .withRules(['color-contrast'])
        .analyze();
      expect(result.violations, `${menu}, ${colorScheme}`).toEqual([]);
    }
  }
});

test('every field shows a focus ring, and gallery cards take clicks anywhere', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/playground/theme');
  await expect(page.locator('.docs-studio')).toHaveAttribute('data-studio-ready', '');
  for (const field of await page.locator('.docs-studio-controls :is(input, select)').all()) {
    await field.focus();
    // Focus set by a script counts as keyboard focus only after a key press.
    await page.keyboard.press('Shift');
    await expect(field).toHaveCSS('outline-style', 'solid');
  }

  await page.goto('/components/');
  const search = page.getByRole('searchbox', { name: 'Filter components' });
  await search.focus();
  await expect(search).toHaveCSS('outline-style', 'solid');
  const card = page.locator('.docs-gallery-card').filter({ hasText: 'Accordion' });
  await card.locator('.docs-thumb').scrollIntoViewIfNeeded();
  const box = (await card.locator('.docs-thumb').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/components\/accordion$/);
});
