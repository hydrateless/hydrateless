import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme-without-fonts';
import '@fontsource-variable/familjen-grotesk';
import '@fontsource-variable/figtree';
import '@fontsource-variable/geist-mono';
import 'hydrateless/hydrateless.css';
import './styles/tokens.css';
import './styles/chrome.css';
import './styles/code.css';
import './styles/demo.css';
import './styles/component.css';
import './styles/gallery.css';
import './styles/studio.css';
import './styles/home.css';
import './styles/modes.css';

import ComponentDoc from './components/ComponentDoc.vue';
import ComponentGallery from './components/ComponentGallery.vue';
import Demo from './components/Demo.vue';
import HomePage from './components/HomePage.vue';
import InstallTabs from './components/InstallTabs.vue';
import ThemeStudio from './components/ThemeStudio.vue';
import BaselineTable from './components/BaselineTable.vue';
import EnhancerReference from './components/EnhancerReference.vue';
import Example from './components/Example.vue';
import KeyboardReference from './components/KeyboardReference.vue';
import TokenReference from './components/TokenReference.vue';
import Layout from './Layout.vue';

// The docs never call `auto(document)`. Each `<Demo>` enhances only its own
// stage, which is what makes its JavaScript switch meaningful: no page-wide
// watcher is waiting to put the behavior back.
export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('ComponentDoc', ComponentDoc);
    app.component('ComponentGallery', ComponentGallery);
    app.component('Demo', Demo);
    app.component('HomePage', HomePage);
    app.component('InstallTabs', InstallTabs);
    app.component('ThemeStudio', ThemeStudio);
    app.component('TokenReference', TokenReference);
    app.component('KeyboardReference', KeyboardReference);
    app.component('Example', Example);
    app.component('EnhancerReference', EnhancerReference);
    app.component('BaselineTable', BaselineTable);
  },
} satisfies Theme;
