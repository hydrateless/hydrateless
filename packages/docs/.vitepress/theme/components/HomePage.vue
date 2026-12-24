<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { FRAMEWORKS, FRAMEWORK_LANGS, useFramework } from '../../shared/framework';
import { tidy } from '../../shared/tidy';
import { usePackageManager } from '../../shared/package-manager';
import { componentCount, componentsByCategory, getComponent } from '../../data/registry';
import { data as metrics } from '../../data/metrics.data';
import { REPO_URL } from '../../data/site';
import { formatBytes } from '../lib/bytes';
import { DEFAULT_THEME, themeTokens, type ThemeOptions } from '../lib/theme';
import CodeView from './CodeView.vue';
import CopyButton from './CopyButton.vue';
import FrameworkSwitcher from './FrameworkSwitcher.vue';
import HomeBench from './HomeBench.vue';
import PaperArt from './PaperArt.vue';
import SizeChart from './SizeChart.vue';
import ThemePreview from './ThemePreview.vue';

const { manager } = usePackageManager();
const install = computed(
  () =>
    `${manager.value} ${manager.value === 'npm' ? 'install' : 'add'} hydrateless @hydrateless/auto`,
);

const { framework } = useFramework();
const modal = getComponent('modal')!.demos[0];
const snippet = computed(() => tidy((modal.code?.[framework.value] ?? modal.render)({})));

const INKS = [
  { name: 'Cobalt', theme: {} },
  { name: 'Plum', theme: { primary: '#804893', neutral: 'match', radius: 10 } },
  { name: 'Forest', theme: { primary: '#1f7a4d', neutral: 'stone', radius: 4 } },
  { name: 'Ember', theme: { primary: '#c2410c', neutral: 'stone', radius: 14 } },
  { name: 'Ink', theme: { primary: '#18181b', neutral: 'gray', radius: 0 } },
] satisfies { name: string; theme: Partial<ThemeOptions> }[];
const ink = ref(1);
const tokens = computed(() => themeTokens({ ...DEFAULT_THEME, ...INKS[ink.value].theme }));

const groups = componentsByCategory();

const FOOTER = [
  {
    title: 'Learn',
    links: [
      ['Getting started', '/guide/getting-started'],
      ['Theming', '/guide/theming'],
      ['Accessibility', '/guide/accessibility'],
      ['Browser support', '/guide/browser-support'],
    ],
  },
  {
    title: 'Use it with',
    links: [
      ['React', '/frameworks/react'],
      ['Vue', '/frameworks/vue'],
      ['Svelte', '/frameworks/svelte'],
      ['Astro', '/frameworks/astro'],
    ],
  },
  {
    title: 'Project',
    links: [
      ['GitHub', REPO_URL],
      ['Release notes', `${REPO_URL}/releases`],
      ['Roadmap', `${REPO_URL}/blob/main/ROADMAP.md`],
      ['Contributing', `${REPO_URL}/blob/main/CONTRIBUTING.md`],
    ],
  },
];
const href = (link: string): string => (link.startsWith('/') ? withBase(link) : link);
</script>

<template>
  <div class="docs-home">
    <header class="docs-hero">
      <PaperArt variant="wide" />
      <div class="docs-home-wrap docs-hero-copy">
        <h1>Components that work before JavaScript does</h1>
        <p>
          Hydrateless is {{ componentCount }} accessible components made of semantic HTML and modern
          CSS. Where an interaction needs script, it adds a few kilobytes and leaves your markup
          alone.
        </p>
        <div class="docs-hero-actions">
          <a class="docs-cta" :href="withBase('/guide/getting-started')">Get started</a>
          <a class="docs-cta is-quiet" :href="withBase('/components/')">See the components</a>
        </div>
        <div class="docs-hero-install">
          <code>{{ install }}</code>
          <CopyButton :text="install" label="Copy install command" noun="Command" />
        </div>
      </div>
      <PaperArt variant="narrow" />
    </header>

    <main>
      <section class="docs-home-wrap docs-home-section">
        <div class="docs-home-lead">
          <h2>Turn the JavaScript off</h2>
          <p>
            These four are live. Flip the switch and keep using them: the browser already knows how
            to open a dialog and close a menu. The enhancers add what it doesn't.
          </p>
        </div>
        <p class="docs-no-js">
          It's off already. What you see below is the HTML and CSS on their own.
        </p>
        <HomeBench />
      </section>

      <section class="docs-home-wrap docs-home-section docs-home-split">
        <div class="docs-home-lead">
          <h2>Pay for what's on the page</h2>
          <p>
            The auto-loader is {{ formatBytes(metrics.auto) }}. It looks for
            <code>data-hl-*</code> attributes and imports only the enhancers it finds, so a page
            that only uses tabs only loads tabs.
          </p>
          <p>
            All {{ componentCount }} components' styles come to {{ formatBytes(metrics.allCss) }}.
            You can also import them one file at a time.
          </p>
        </div>
        <SizeChart :sizes="metrics.js" />
      </section>

      <section class="docs-home-wrap docs-home-section docs-home-split is-reversed">
        <div class="docs-home-lead">
          <h2>The same component, wherever you write it</h2>
          <p>
            Plain HTML is the baseline. The React, Vue, and Svelte packages render that same markup
            on the server and wire up the same enhancers, with props and bindings that fit each
            framework.
          </p>
          <p class="docs-home-links">
            <a :href="withBase('/frameworks/react')">React</a>
            <a :href="withBase('/frameworks/vue')">Vue</a>
            <a :href="withBase('/frameworks/svelte')">Svelte</a>
            <a :href="withBase('/frameworks/astro')">Astro</a>
          </p>
        </div>
        <CodeView :code="snippet" :lang="FRAMEWORK_LANGS[framework]">
          <template #bar><FrameworkSwitcher :only="FRAMEWORKS" /></template>
        </CodeView>
      </section>

      <section class="docs-home-wrap docs-home-section">
        <div class="docs-home-lead">
          <h2>One color in, both schemes out</h2>
          <p>
            Every component reads the same CSS variables, and each color carries its light and dark
            value together. Change the palette once and everything follows.
          </p>
        </div>
        <div class="docs-home-inks" role="group" aria-label="Theme">
          <button
            v-for="(item, i) in INKS"
            :key="item.name"
            type="button"
            :aria-pressed="ink === i"
            @click="ink = i"
          >
            <i :style="{ background: item.theme.primary ?? DEFAULT_THEME.primary }" />{{
              item.name
            }}
          </button>
          <a :href="withBase('/playground/theme')">Make your own in the theme studio</a>
        </div>
        <ThemePreview :tokens="tokens" />
      </section>

      <section class="docs-home-index">
        <div class="docs-home-wrap docs-home-section">
          <h2>All {{ componentCount }} components</h2>
          <div class="docs-home-groups">
            <div v-for="group in groups" :key="group.category">
              <h3>{{ group.category }}</h3>
              <ul>
                <li v-for="item in group.items" :key="item.slug">
                  <a :href="withBase(`/components/${item.slug}`)">{{ item.name }}</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="docs-footer">
      <div class="docs-home-wrap">
        <div class="docs-footer-brand">
          <img :src="withBase('/logo.svg')" alt="" width="36" height="36" />
          <p>Hydrateless is free and open source under the MIT license.</p>
        </div>
        <nav v-for="group in FOOTER" :key="group.title" :aria-label="group.title">
          <h2>{{ group.title }}</h2>
          <ul>
            <li v-for="[text, link] in group.links" :key="link">
              <a :href="href(link)">{{ text }}</a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  </div>
</template>
